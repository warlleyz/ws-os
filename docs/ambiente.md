# Ambiente de desenvolvimento

## Versões conferidas

| Ferramenta | Versão |
| --- | --- |
| Git | 2.56.1.windows.2 |
| Visual Studio Code | 1.149.0 |
| Node.js | 26.15.1 |
| npm | 11.21.3 |

O ambiente usa Windows 11, versão 26H2, x64. Git Bash é o terminal principal. PowerShell 7.7.0 também está disponível. Docker e WSL2 são opcionais.

## Conferência

Execute no Git Bash:

```bash
git --version
code --version
node --version
npm --version
git status --short --branch
git remote -v
```

No PowerShell deste computador, `npm` resolve para um script bloqueado pela política de execução. Caso use esse terminal, execute `npm.cmd` no lugar de `npm`. Não é necessário alterar a política.

## Repositório

Remoto: `https://github.com/warlleyz/ws-os`.

O desenvolvimento ocorre na branch `main`. Antes de cada commit, confira `git diff --cached` para evitar incluir credenciais, configurações locais, dependências instaladas e resultados de build.

As versões das dependências da aplicação serão fixadas na Etapa 02, após a verificação de compatibilidade.
