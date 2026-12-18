# warlleys.dev

Portfólio de Warlley apresentado como um sistema operacional virtual para a web. O projeto começa de uma base vazia e seguirá o plano de desenvolvimento aprovado.

## Estado

Etapa 02: base Next.js com App Router, TypeScript estrito e CSS Modules. A rota inicial exibe uma página provisória.

## Ambiente

O desenvolvimento usa Windows, Git Bash, Visual Studio Code, Git, Node.js 26 LTS e npm. Docker e WSL2 são opcionais. Consulte [docs/ambiente.md](docs/ambiente.md) para as versões conferidas e os comandos de verificação.

## Desenvolvimento

O código será desenvolvido na branch `main`, uma etapa por vez. Os commits seguem Conventional Commits: prefixo em inglês e descrição em português.

## Executar localmente

```bash
npm ci
npm run dev
```

Abra `http://localhost:3000`.

## Verificações da base

```bash
npm run typecheck
npm run build
```

Nenhuma variável privada é exigida nesta etapa. Consulte `.env.example` antes de configurar integrações futuras.

## Qualidade e testes

```bash
npm run typecheck
npm run lint
npm run format:check
npm run test:unit
npm run build
npx playwright install chromium
npm run test:e2e
```

O navegador é instalado uma vez por ambiente. O GitHub Actions executa as mesmas verificações no Linux a cada push ou pull request para `main`. O workflow não publica a aplicação.
