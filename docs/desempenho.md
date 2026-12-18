# Linha de base de desempenho

## Escopo e ambiente

Medição de laboratório da aplicação-base no commit `44c67c2`, com Node.js 26.15.1 e npm 11.21.3. O servidor foi iniciado com `npm run build` e `npm run start` em `http://127.0.0.1:3000`.

O medidor `tests/performance/baseline.mjs` usa Playwright Chromium sem interface, viewport de 1366 × 768 e escala de dispositivo 1. CPU, memória física, versão do Windows, versão exata do Chromium e condições de carga da máquina ainda não foram registradas. A matriz desta linha de base é Desktop 1366 × 768, Chromium do Playwright, rede local sem limitação artificial e servidor Next.js de produção. Mobile, Tablet, outros navegadores e redes limitadas ficam na matriz de homologação futura; nenhuma medição deles foi realizada aqui. Repetições só são comparáveis quando essas condições e o conteúdo da rota coincidem.

Cada rota recebeu cinco repetições. Em cada repetição, a primeira navegação usa um contexto novo do navegador; a segunda recarrega a mesma página no mesmo contexto. Isso distingue cache do contexto, mas não garante cache frio do sistema operacional, do servidor ou do processo Chromium. As rotas foram medidas sequencialmente.

`responseMs`, `loadMs` e FCP são tempos relativos ao início da navegação. `transferredBytes` soma os valores relatados pela Performance API para documento e recursos; pode não representar todos os bytes efetivamente transmitidos. O carregamento da página não equivale ao boot do sistema.

## Resultados

A primeira execução diagnosticou que o FCP era consultado cedo demais. Após aguardar duas animações do navegador, a segunda execução passou a coletá-lo. As medianas de `loadMs` das duas execuções são apresentadas para conferir a variação. As demais medianas abaixo pertencem à segunda execução.

| Rota  | Cache          | `loadMs` mediana, execução 1 | `loadMs` mediana, execução 2 | FCP mediana, execução 2 | Amostras válidas de FCP | Bytes relatados por amostra |
| ----- | -------------- | ---------------------------: | ---------------------------: | ----------------------: | ----------------------: | --------------------------: |
| `/`   | Contexto novo  |                      52,6 ms |                      51,7 ms |                   66 ms |                     4/5 |                     233.283 |
| `/`   | Recarregamento |                      17,6 ms |                      20,4 ms |                   28 ms |                     5/5 |                         300 |
| `/os` | Contexto novo  |                      49,5 ms |                      51,8 ms |                   48 ms |                     5/5 |                     232.234 |
| `/os` | Recarregamento |                      16,5 ms |                      16,1 ms |                   20 ms |                     5/5 |                         300 |

Na segunda execução, `loadMs` variou de 39,7 a 58,9 ms em `/` com contexto novo e de 15,9 a 23,9 ms no recarregamento. Em `/os`, variou de 48 a 60 ms com contexto novo e de 15,1 a 20,6 ms no recarregamento. Um FCP frio de `/` retornou `null`; não foi substituído por zero ou por estimativa.

As duas rodadas usaram o mesmo medidor, servidor, rotas e viewport, exceto pela espera acrescentada antes da leitura das entradas de pintura na segunda rodada. A comparação de `loadMs` é apenas uma verificação inicial de repetibilidade, não uma garantia de estabilidade sob outras cargas.

## Orçamentos provisórios

Os limites abaixo são hipóteses para orientar as próximas implementações. Só serão aceitos ou ajustados após medição das operações reais em uma matriz de Desktop, Mobile e Tablet, com rede e carga definidas.

| Operação                             | Orçamento inicial                                                                                                          | Situação                                  |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Página pública local                 | Investigar regressão quando a mediana de `loadMs` aumentar mais de 30% e mais de 20 ms na mesma configuração               | Base medida apenas em Desktop local       |
| Boot até área de trabalho utilizável | Propor até 3 s no cenário controlado                                                                                       | Ainda não implementado; medir na etapa 07 |
| Abertura de aplicativo comum         | Propor até 1 s até interação disponível                                                                                    | Ainda não implementada                    |
| Memória do ambiente                  | Registrar uso inicial, pico e crescimento após ciclos de abrir e fechar antes de fixar limite                              | Não medida nesta etapa                    |
| Fluidez                              | Propor 60 quadros/s nas interações simples, sem bloquear a interação por mais de 200 ms                                    | Não medida nesta etapa                    |
| Consumo ocioso                       | Observar CPU e atividade de rede por pelo menos 60 s após estabilização; exigir ausência de trabalho periódico dispensável | Não medido nesta etapa                    |
| Runtime do Lab                       | Medir separadamente de página, boot e aplicativos                                                                          | Não existe; execução permanece desativada |

Os orçamentos propostos não são resultados nem metas aprovadas para produção. Não comparar diretamente os tempos locais com métricas reais de visitantes. LCP, INP e CLS exigem instrumentação e cenários próprios em etapas posteriores.

## Repetição

Com o mesmo commit e configuração:

```bash
npm run build
npm run start
```

Em outro terminal:

```bash
node tests/performance/baseline.mjs
```

Registrar data, hardware, versão do Chromium, carga da máquina, resultados e alterações do medidor antes de comparar novas rodadas. Interromper a comparação quando rota, conteúdo, viewport, modo do servidor ou condições de rede forem diferentes; criar uma nova linha de base.

## Terceira execução

Uma terceira execução do medidor corrigido manteve cinco amostras por cenário. As medianas de `loadMs` foram 48,5 ms para `/` com contexto novo, 20,1 ms para `/` recarregada, 58,6 ms para `/os` com contexto novo e 19,9 ms para `/os` recarregada.

Um FCP frio de `/` voltou a retornar `null`, indicando uma lacuna persistente na coleta dessa métrica. No recarregamento de `/os`, uma amostra de `loadMs` chegou a 35 ms, embora a mediana tenha permanecido em 19,9 ms. Esses dados mostram variação entre execuções; não justificam alterar os orçamentos provisórios nem afirmar estabilidade em outros ambientes.
