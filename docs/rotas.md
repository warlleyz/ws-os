# Rotas e navegação do portfólio

A URL não muda quando o visitante abre aplicativos, arquivos ou outros recursos dentro do ambiente virtual. O estado de janelas e instâncias pertence à sessão operacional, não ao caminho do navegador.

`/os` é a entrada geral do ambiente. Um caminho direto, como `/about-me`, identifica um destino inicial: o sistema executa o boot obrigatório, valida o destino e, quando o aplicativo estiver disponível e o acesso for autorizado, abre-o. Um destino inválido deve produzir uma saída segura.

A rota `/` é pública e acessível sem inicializar o ambiente. A apresentação de conteúdo profissional indexável em caminhos de aplicativos precisa respeitar os links diretos e será definida antes da implementação das páginas públicas. A tela de boot não representa esse conteúdo.

Na Etapa 07, `/os` inicializa o núcleo mínimo. `/about-me` preserva o destino durante o boot, mas o aplicativo Sobre Mim ainda não existe: a rota informa a indisponibilidade e permanece fora do índice. Um caminho desconhecido retorna 404 sem iniciar o ambiente. A abertura do aplicativo dependerá de seu registro e da autorização de acesso quando ele for implementado.

A rota `/` continua pública sem boot. O conteúdo profissional indexável de `/about-me` será definido antes de remover `noindex`; o texto de boot não substitui esse conteúdo.
