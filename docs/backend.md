# Backend — decisões

Decisões para a API fornecida pelo professor. Os requisitos do frontend estão em [requisitos.md](requisitos.md) e nos arquivos de cada etapa.

## Base

| Decisão | Escolha |
| --- | --- |
| Linguagem e framework | Java com Spring Boot |
| Banco de dados | SQLite, num arquivo dentro de um volume do Docker |
| Como as equipes rodam a API | `docker compose up --build` (instruções no [README](../README.md)) |
| Documentação da API | Swagger (OpenAPI), em `/swagger-ui.html` |
| Token | JWT com expiração (24 horas por padrão), enviado no header `Authorization: Bearer <token>` |
| Administrador | Login próprio, em `POST /auth/admin/login`. Mesma tabela de usuários dos estudantes, com um campo de papel (`estudante` ou `administrador`) |

## Docker Compose

O [`docker-compose.yml`](../docker-compose.yml) da raiz sobe dois serviços:

| Serviço | O que faz | Porta |
| --- | --- | --- |
| `api` | API Spring Boot, construída a partir de `backend/` | 8080 |
| `armazenamento` | Armazenamento das fotos, com [RustFS](https://rustfs.com) (compatível com S3) | 9000 (API S3) e 9001 (console, em `/rustfs/console/`) |

- O banco SQLite fica em `/app/data/marketplace.db`, no volume `dados`. As fotos ficam no volume `fotos`.
- A pasta `backend/db` é montada em `/app/db`. Ao subir, a API aplica com o Flyway as migrações de `backend/db/migration` que faltam (`V1__schema.sql`, `V2__carga.sql`, `V3__corrige_local_de_entrega.sql` e `V4__etapa_2.sql`) e envia para o armazenamento as fotos de exemplo de `backend/db/fotos/` que ainda não estão lá. As equipes criam as suas com subversões (`V4_1__categorias.sql`). Detalhes em [banco-de-dados.md](banco-de-dados.md).
- Ao iniciar, a API cria o bucket `marketplace` se ele ainda não existir.
- Variáveis de ambiente: `.env` (copiado de [`.env.example`](../.env.example)) com as credenciais do armazenamento (`S3_ACCESS_KEY` e `S3_SECRET_KEY`), segredo e expiração do JWT; o compose acrescenta `DB_URL`, `CARGA_DIR`, `S3_ENDPOINT`, `S3_PUBLIC_URL` e `S3_BUCKET`.
- A API fala com o armazenamento por `S3_ENDPOINT` (`http://armazenamento:9000`), mas assina as URLs das fotos com `S3_PUBLIC_URL` (`http://localhost:9000`). A assinatura depende do host, e é esse endereço que o navegador acessa.

## Dados

- **Estado de conservação:** lista fixa de valores, guardada como enum: `novo`, `seminovo` e `usado`.
- **Contato:** telefone/WhatsApp, obrigatório no cadastro e na edição do perfil, porque é por ele que os estudantes negociam. A API valida; a coluna `telefone` aceita nulo por causa do administrador e das contas criadas antes dessa regra, que precisam informar o telefone na próxima edição do perfil.
- **Categorias:** nome e `slug`. O `slug` é o identificador usado na URL e no filtro da busca (`?categoria=eletronicos`): minúsculas, sem acentos e com hífen no lugar de espaços. A migração de carga traz a categoria de exemplo "Eletrônicos" (`eletronicos`); cada equipe acrescenta as suas numa migração nova.
- **Cursos:** carregados pela migração de carga:
    - Análise e Desenvolvimento de Sistemas
    - Engenharia de Controle e Automação
    - Engenharia Civil
    - Licenciatura em Matemática
    - Técnico Integrado em Edificações
    - Técnico Integrado em Eletromecânica
    - Técnico Integrado em Informática
    - Técnico Subsequente em Edificações
    - Técnico Subsequente em Eletromecânica
    - Técnico em Meio Ambiente

## Fotos

- Fotos de anúncios e de perfil ficam no serviço `armazenamento` (RustFS, compatível com S3), que sobe junto com a API.
- As respostas da API trazem URLs assinadas para as fotos, prontas para usar em `<img>`.
- O frontend envia as fotos para a própria API (multipart), que as grava no armazenamento. As URLs assinadas expiram em 1 hora.

## Paginação

- Toda listagem aceita `pagina` (a partir de 1) e `tamanho`.
- Valores aceitos para `tamanho`: 5, 10, 25 e 50. Padrão: 10.
- Formato da resposta: `{ itens, pagina, tamanho, total, totalPaginas }`.

## Lista de interesse

- `GET /interesses` devolve a lista completa, sem paginação: o botão "Tenho interesse" precisa saber se o anúncio está nela.
- `PUT /interesses/{anuncioId}` adiciona e `DELETE /interesses/{anuncioId}` tira. Repetir a chamada não dá erro nem muda o que foi guardado.
- O estudante não pode adicionar o próprio anúncio (403).
- Ao adicionar um anúncio à lista, a API guarda o estado que o anúncio tinha naquele momento.
- A listagem devolve, para cada anúncio, o estado ao adicionar (`estadoAoAdicionar`), o estado atual (`anuncio.estado`) e se foi removido (`anuncio.removido`). Com isso o frontend mostra que o anúncio mudou de estado desde que foi adicionado (RF05.2).

## Administração

- A migração `V4__etapa_2.sql` cria um administrador de exemplo: `admin@ifpb.edu.br`, senha `senha123`. Outros administradores são cadastrados por migração.
- Os tokens não se misturam: os endpoints `/admin` recusam o token de estudante, e o administrador só acessa os endpoints `/admin`, o `GET /usuarios/eu` (para restaurar a sessão) e os públicos.
- `GET /admin/anuncios` filtra por `modalidade`, `categoria`, `estado` e `busca` (parte do título, sem diferenciar maiúsculas nem acentos). O padrão é mais recentes primeiro; `direcao=asc` inverte.
- `POST /admin/anuncios/{id}/remocao` remove, com `{ "motivo": "..." }` de até 500 caracteres. Não há como desfazer.
- O anúncio removido continua no banco. Só o dono o vê, em `GET /usuarios/{id}/anuncios` e `GET /anuncios/{id}`, com `removido: true` e `motivoRemocao`, e não pode mais editá-lo nem mudar o estado. Para os demais, o detalhe responde 404.

## Mais desejados (RF07)

- Endpoint público, sem token: `GET /anuncios/mais-desejados`.
- Considera só anúncios ativos e conta os interesses adicionados nos últimos 30 dias. Anúncios sem nenhum interesse no período não aparecem, e no empate o mais recente vem primeiro.
- A posição é a do ranking já filtrado.
- Aceita filtros por modalidade e categoria e a paginação padrão.

## O que a API precisa oferecer

| Área | Necessidade | Requisito |
| --- | --- | --- |
| Autenticação | Cadastro com validação do domínio `@academico.ifpb.edu.br`, login de estudante, login de administrador, lista de cursos | RF01, RF06 |
| Perfil | Ver perfil próprio e de outros, editar dados, enviar foto | RF02 |
| Anúncios | Criar e editar com 1 a 10 fotos e foto de capa, alterar estado, detalhe | RF03 |
| Busca | Filtros por modalidade, categoria e faixa de preço; `ordem` (`data` ou `preco`) e `direcao` (`asc` ou `desc`); paginação | RF04 |
| Lista de interesse | Adicionar, remover, listar com estado ao adicionar e estado atual | RF05 |
| Administração | Listagem geral com filtros, detalhe, remoção com motivo; o dono continua vendo o anúncio removido e o motivo | RF06, RF02.4 |
| Mais desejados | Ranking público, sem token | RF07 |
| Carga | Migrações do Flyway com o schema, os cursos e a categoria de exemplo | — |
