# Rotas e navegação do portfólio

A URL não muda quando o visitante abre aplicativos, arquivos ou outros recursos dentro do ambiente virtual. O estado de janelas e instâncias pertence à sessão operacional, não ao caminho do navegador.

`/os` é a entrada geral do ambiente. Um caminho direto, como `/about-me`, identifica um destino inicial: o sistema executa o boot obrigatório, valida o destino e então abre o aplicativo correspondente. Um destino inválido deve produzir uma saída segura.

A rota `/` é pública e acessível sem inicializar o ambiente. A apresentação de conteúdo profissional indexável em caminhos de aplicativos precisa respeitar os links diretos e será definida antes da implementação das páginas públicas. A tela de boot não representa esse conteúdo.

Nesta etapa, apenas `/` e `/os` estão implementados. O contrato de destino direto será conectado ao boot na Etapa 07.
