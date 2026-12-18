import { describe, expect, it } from "vitest";
import { checkArchitecture, readProjectSources } from "../architecture/check";

describe("fronteiras arquiteturais", () => {
  it("mantém os módulos reais dentro das fronteiras", () => {
    expect(checkArchitecture(readProjectSources())).toEqual([]);
  });

  it("rejeita import privado, servidor no cliente e ciclo", () => {
    const violations = checkArchitecture(
      new Map([
        ["src/system/registry/private.ts", "export const value = 1;"],
        ["src/system/lifecycle/index.ts", 'import "../registry/private";'],
        [
          "src/app/client.tsx",
          '"use client"; import "../system/security/server/secret";'
        ],
        ["src/system/security/server/secret.ts", 'import "server-only";'],
        ["src/apps/one/index.ts", 'import "../two";'],
        ["src/apps/two/index.ts", 'import "../one";']
      ])
    );

    expect(violations.some((item) => item.startsWith("private:"))).toBe(true);
    expect(violations.some((item) => item.startsWith("server:"))).toBe(true);
    expect(violations.some((item) => item.startsWith("cycle:"))).toBe(true);
  });
});
