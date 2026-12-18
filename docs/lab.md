# Lab: fronteiras e provas futuras

## Estado nesta etapa

O Lab ainda não está implementado. As rotas atuais são `/` e `/os`; esta última exibe apenas uma entrada provisória. Os contratos de registro e ciclo de vida de módulos não oferecem execução de programas enviados pelo visitante. Não há adaptador do Lab registrado nem endpoint de execução no código da aplicação desta etapa.

Esta inspeção do código-fonte não substitui uma prova de isolamento. A execução e a prévia de conteúdo não confiável permanecem desativadas até que cada capacidade aplicável seja implementada, testada e autorizada nas etapas 43 e 44.

## Separação de responsabilidades

| Parte    | Responsabilidade planejada                                        | Limite                                                                            |
| -------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Editor   | Editar projetos e arquivos autorizados, sem executar o conteúdo   | Edição deve continuar utilizável quando prévia ou execução falhar                 |
| Prévia   | Apresentar somente formatos e combinações aprovados               | Conteúdo isolado do contexto privilegiado, dos segredos e dos serviços do sistema |
| Execução | Iniciar somente runtimes aprovados para uma tecnologia específica | Ambiente descartável, limites de tempo, memória, concorrência, arquivos e rede    |
| Núcleo   | Autorizar operações e coordenar ciclo de vida                     | Não interpretar código do usuário nem repassar credenciais ao runtime             |

Nenhuma dessas partes deve receber privilégios por estar aberta na mesma janela do portfólio. Um módulo de teste que implementa o contrato de ciclo de vida não é uma autorização para executar código arbitrário.

## Tecnologias a avaliar

Na etapa 43, distinguir **edição**, **diagnóstico**, **prévia** e **execução** para HTML, CSS, JavaScript, TypeScript, React, Python, Java, C#, C/C++ e SQL. JSON é formato de dados, não runtime. A possibilidade de editar uma linguagem não implica que sua execução seja suportada.

Comparar CodeMirror 6 e Monaco no mesmo projeto e nos ambientes Desktop, Tablet e Mobile. Registrar acessibilidade, teclado, toque, tamanho carregado, memória, licença e custo. A escolha do editor não aprova nenhum ambiente de execução.

## Dez cenários obrigatórios de isolamento

Para cada tecnologia e capacidade aplicável, registrar configuração, versão, ambiente, resultado observado e evidência. Marcar **não aplicável** com justificativa; não interpretar um teste não executado como aprovação.

|  Nº | Cenário             | Evidência necessária                                         |
| --: | ------------------- | ------------------------------------------------------------ |
|   1 | Programa básico     | Saída correta no runtime permitido                           |
|   2 | Loop infinito       | Interrupção no limite de tempo                               |
|   3 | Consumo de recursos | Limites impedem indisponibilidade e abuso                    |
|   4 | Acesso a arquivos   | Apenas arquivos autorizados ficam acessíveis                 |
|   5 | Acesso à rede       | Restrições de rede são aplicadas e verificadas               |
|   6 | Acesso a segredos   | Credenciais e variáveis privadas ficam inacessíveis          |
|   7 | Prévia maliciosa    | Sem acesso ao contexto privilegiado da aplicação             |
|   8 | Concorrência        | Limite de execuções simultâneas é respeitado                 |
|   9 | Cancelamento        | Processos e recursos são liberados após encerrar             |
|  10 | Falha do runtime    | Núcleo, demais aplicativos e arquivos continuam operacionais |

As provas devem ocorrer em ambiente descartável e com dados de teste. Repetir os cenários após mudanças de runtime, política de isolamento, permissões ou plataforma. Testar a recuperação sem salvar implicitamente alterações no projeto original.

## Riscos e critérios de interrupção

| Risco                                            | Controle exigido antes da ativação                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Código acessar o servidor Next.js ou credenciais | Isolamento demonstrado; nunca executar código do visitante no processo privilegiado                           |
| Prévia alcançar a aplicação principal            | Separação de origem e permissões comprovada para o conteúdo aplicável                                         |
| Execução ilimitada ou persistente                | Tempo, recursos, concorrência, cancelamento e descarte verificados                                            |
| Acesso indevido a arquivos ou rede               | Escopo mínimo e bloqueios comprovados com testes negativos                                                    |
| Falha interromper a edição                       | Editor e exportação permanecem independentes do runtime                                                       |
| Serviço remoto gerar custo ou exposição          | Avaliação separada de isolamento, autenticação, limites, privacidade e custo; autorização antes da integração |

Se qualquer controle obrigatório não tiver prova suficiente, manter **desativadas** a execução e a prévia afetadas. Um resultado positivo em uma linguagem, dispositivo ou runtime não libera automaticamente os demais. Não registrar o Lab como completo enquanto uma capacidade obrigatória permanecer sem comprovação.

## Próximos marcos

A etapa 43 define limites e executa as provas por tecnologia. A etapa 44 integra somente adaptadores aprovados, com cancelamento, descarte e prévia isolada. Até lá, este documento é um plano de validação e uma regra de bloqueio, não uma declaração de que o Lab já é seguro.
