import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

type Sources = Map<string, string>;

export function readProjectSources(): Sources {
  const sources: Sources = new Map();
  const root = process.cwd();

  function visit(directory: string): void {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        visit(fullPath);
      } else if (entry.isFile() && /\.tsx?$/.test(entry.name)) {
        const name = path.relative(root, fullPath).replaceAll("\\", "/");
        sources.set(name, readFileSync(fullPath, "utf8"));
      }
    }
  }

  visit(path.join(root, "src"));
  return sources;
}

export function checkArchitecture(sources: Sources): string[] {
  const violations: string[] = [];
  const graph = new Map<string, string[]>();
  const clients = new Set<string>();
  const servers = new Set<string>();

  function owner(file: string): string | null {
    const parts = file.split("/");
    if (
      parts[0] === "src" &&
      ["system", "apps", "widgets"].includes(parts[1]) &&
      parts.length >= 4
    ) {
      return parts.slice(0, 3).join("/");
    }
    return null;
  }

  function resolve(from: string, specifier: string): string | undefined {
    const base = specifier.startsWith("@/")
      ? `src/${specifier.slice(2)}`
      : specifier.startsWith(".")
        ? path.posix.normalize(
            path.posix.join(path.posix.dirname(from), specifier)
          )
        : null;
    if (!base) return undefined;

    return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find(
      (name) => sources.has(name)
    );
  }

  for (const [file, content] of sources) {
    const parsed = ts.createSourceFile(
      file,
      content,
      ts.ScriptTarget.Latest,
      true,
      file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
    );
    const first = parsed.statements[0];
    if (
      first &&
      ts.isExpressionStatement(first) &&
      ts.isStringLiteral(first.expression) &&
      first.expression.text === "use client"
    ) {
      clients.add(file);
    }
    if (file.includes("/server/") || /\.server\.tsx?$/.test(file)) {
      servers.add(file);
    }

    const imports: string[] = [];
    function collect(node: ts.Node): void {
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier)
      ) {
        imports.push(node.moduleSpecifier.text);
      }
      if (
        ts.isCallExpression(node) &&
        node.expression.kind === ts.SyntaxKind.ImportKeyword &&
        node.arguments[0] &&
        ts.isStringLiteral(node.arguments[0])
      ) {
        imports.push(node.arguments[0].text);
      }
      ts.forEachChild(node, collect);
    }
    collect(parsed);

    if (imports.includes("server-only")) servers.add(file);
    const dependencies: string[] = [];
    for (const specifier of imports) {
      const target = resolve(file, specifier);
      if (!target) continue;
      dependencies.push(target);

      const sourceOwner = owner(file);
      const targetOwner = owner(target);
      if (
        sourceOwner &&
        targetOwner &&
        sourceOwner !== targetOwner &&
        !target.endsWith("/index.ts") &&
        !target.endsWith("/contract.ts")
      ) {
        violations.push(`private: ${file} -> ${target}`);
      }
    }
    graph.set(file, dependencies);
  }

  function reachesServer(file: string, visited: Set<string>): boolean {
    if (servers.has(file)) return true;
    if (visited.has(file)) return false;
    visited.add(file);
    return (graph.get(file) ?? []).some((next) => reachesServer(next, visited));
  }

  for (const client of clients) {
    if (reachesServer(client, new Set())) {
      violations.push(`server: ${client}`);
    }
  }

  const visited = new Set<string>();
  const active = new Set<string>();
  function detectCycle(file: string): void {
    if (active.has(file)) {
      violations.push(`cycle: ${file}`);
      return;
    }
    if (visited.has(file)) return;
    visited.add(file);
    active.add(file);
    for (const next of graph.get(file) ?? []) detectCycle(next);
    active.delete(file);
  }

  for (const file of graph.keys()) detectCycle(file);
  return violations;
}
