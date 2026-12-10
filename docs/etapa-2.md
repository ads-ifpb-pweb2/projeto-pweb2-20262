# Etapa 2 — Service Workers e Microfrontends

Visão geral, perfis, rotas e regras gerais do projeto: [requisitos.md](requisitos.md).

**Temas:** Service Workers (cache) e microfrontends com Module Federation.

**Entrega:** link do repositório e apresentação em sala no dia 28/01/2027. Não há entrega depois do prazo.

Esta é a última etapa do projeto. Os requisitos da etapa 1 continuam valendo e devem seguir funcionando.

## Mudanças na etapa 1

Alguns pontos da [etapa 1](etapa-1.md) mudaram depois da entrega. Ajustem a aplicação:

- **Telefone/WhatsApp obrigatório** no cadastro e na edição do perfil (RF01 e RF02). Sem ele, a API responde 400. É por esse contato que os estudantes negociam.
- **O botão "Negociar" sai** do detalhe do anúncio (RF03), porque o projeto não tem mais chat.
- **O botão "Tenho interesse" passa a funcionar** (RF05). A API não aceita interesse no próprio anúncio.

Antes de trazer o backend da etapa 2 para o repositório da equipe, sigam o passo a passo de [banco-de-dados.md](banco-de-dados.md#atualizar-o-backend-para-a-etapa-2).

## O que entregar

- RF05 Lista de interesse e RF06 Administração.
- RF02.4: em `/perfil`, o anúncio removido pelo administrador continua visível só para o dono, marcado como "Removido pelo administrador" e com o motivo.
- RF07 Mais desejados: nova seção do painel de administração, construída como microfrontend com Module Federation.
- Service worker com cache da casca da aplicação (detalhes abaixo).
- No mínimo 10 testes unitários e 5 testes end-to-end (e2e), incluindo testes do microfrontend.

## Stack e requisitos técnicos

Tudo o que a [etapa 1](etapa-1.md) exige continua valendo. Esta etapa acrescenta:

- **Service worker:** cache da casca da aplicação, conforme a seção abaixo. Escrito pela equipe, sem Workbox nem plugins que geram o service worker.
- **Module Federation:** a seção Mais desejados (RF07) é um microfrontend separado, carregado pela aplicação principal. Ele é um projeto próprio, numa pasta do mesmo repositório, e roda em outra porta.
- **Testes automatizados:** no mínimo 10 testes unitários e 5 testes end-to-end (e2e), somando a aplicação principal e o microfrontend, com pelo menos 1 unitário e 1 e2e do microfrontend. Os unitários usam Vitest com Testing Library; os e2e usam Playwright e rodam com a API real.
- **Apresentação:** com a versão de produção (build e preview) da aplicação principal e do microfrontend, para mostrar o uso sem conexão.

## Service worker

1. O frontend registra um service worker que guarda em cache só a casca da aplicação (HTML, CSS, JavaScript e ícones). Dados da API não ficam em cache.
2. Sem conexão, a aplicação abre e mostra uma tela de "sem conexão".

## RF05 – Lista de interesse

Rota: `/interesses`.

**Redux:** estado `interesses` com os anúncios da lista de interesse e o status das requisições; thunks para carregar, adicionar e remover. O botão "Tenho interesse" do detalhe do anúncio lê este estado para saber se o anúncio já está na lista.

1. O estudante adiciona e remove anúncios da sua lista de interesse.
2. A lista indica quando um anúncio mudou de estado desde que o estudante o adicionou (por exemplo, de ativo para reservado) ou foi removido.

## RF06 – Administração

Rotas: `/admin/login`, `/admin`, `/admin/anuncios`, `/admin/anuncios/:id`.

**Redux:** estado `admin` só com a sessão do administrador (separada de `auth`) e o status do login; thunks de login e logout. A listagem, o detalhe e a remoção ficam fora do Redux, no estado local de cada página, e os filtros ficam só na URL.

1. O administrador entra por `/admin/login` e usa um painel próprio, separado das telas dos estudantes. A rota `/admin` redireciona para `/admin/anuncios`.
2. `/admin/anuncios` lista os anúncios de todos os estudantes, em qualquer estado (ativo, pausado, reservado, vendido ou concluído), com paginação tradicional. Anúncios removidos não aparecem.
3. Cada linha mostra foto de capa, título, anunciante, modalidade, estado e data de publicação, com link para o detalhe e um botão "Remover".
4. A listagem tem filtros por modalidade, categoria e estado, busca por título e ordenação por mais recentes. Filtros, ordenação e página ficam na query string. Exemplo: `/admin/anuncios?modalidade=venda&estado=ativo&busca=notebook&pagina=2`.
5. `/admin/anuncios/:id` mostra o anúncio completo (galeria de fotos, dados e anunciante) e o botão "Remover".
6. Remover, na listagem ou no detalhe, abre uma confirmação com o campo de motivo, obrigatório. Depois de confirmada, o anúncio sai da listagem, e quem estava no detalhe volta para `/admin/anuncios`.

## RF07 – Mais desejados

Rota: `/admin/mais-desejados`.

**Redux:** não usa. O ranking fica no estado local da página.

1. Nova seção do painel de administração, acessível por um item "Mais desejados" no menu do painel.
2. A seção lista só anúncios ativos, ordenados pela quantidade de estudantes que os adicionaram à lista de interesse nos últimos 30 dias, do maior para o menor, com paginação tradicional.
3. Cada linha mostra a posição no ranking, a foto de capa, o título, o anunciante, a modalidade, o estado e a quantidade de interessados, com link para `/admin/anuncios/:id`.
4. Filtros por modalidade e categoria. Filtros e página ficam na query string. Exemplo: `/admin/mais-desejados?modalidade=doacao&pagina=2`.
5. A seção é um microfrontend separado, integrado com Module Federation: a aplicação principal o carrega na rota `/admin/mais-desejados`. O restante do painel (RF06) continua na aplicação principal.
6. O microfrontend consulta um endpoint público da API, sem token, e não depende da sessão da aplicação principal. Quem protege a rota é a aplicação principal: sem sessão de administrador, `/admin/mais-desejados` redireciona para `/admin/login`, como as demais rotas `/admin`.
7. Se o microfrontend estiver fora do ar, a rota mostra uma mensagem de erro e o restante do painel continua funcionando.
