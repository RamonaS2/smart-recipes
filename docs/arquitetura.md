# Arquitetura e rotas

## Caminho de uma operação

`frontend/src/App.tsx` escolhe a página. Os serviços de domínio usam `services/api.ts` para enviar JSON, limitar a espera a 90 segundos por requisição e tratar expiração. `VITE_API_URL` recebe uma origem sem barra final; o padrão `/api` exige proxy que remova esse prefixo. A API não monta `/api` diretamente.

`backend/src/server.ts` abre a porta; `app.ts` também pode ser importado pelo teste. Routers escolhem o controlador, que valida a entrada e chama o serviço. `mealsService.ts` usa `database/catalog.ts` e o mesmo Prisma das coleções. O navegador busca os SVGs na origem React. [Modelo relacional](catalogo.md).

## Navegação

| Caminho | Uso |
| --- | --- |
| `/`, `/register` | Login e criação da conta; com sessão, redirecionam ao catálogo |
| `/meals` | Busca, categorias e estados de erro ou lista vazia |
| `/meals/:id` | Medidas, instruções, favorito e início do preparo |
| `/meals/:id/in-progress` | Checklist e conclusão |
| `/favorite-recipes`, `/done-recipes` | Favoritos e histórico |
| `/profile` | Conta e saída |

Sem sessão, as demais páginas redirecionam ao login. O fallback de caminho desconhecido é `/`. A navegação da SPA não determina a autorização da API.

## HTTP

| Método e caminho | Entrada e resultado | Sessão da API |
| --- | --- | --- |
| `GET /` | Indica processo ativo, não testa o banco | Não |
| `GET /ready` | Consulta `SELECT 1` via Prisma. Responde 200 com `application: up, database: up` ou 503 com `application: up, database: down` se a consulta falhar | Não |
| `POST /login/register`, `POST /login` | JSON com `email` e `password` (12–128 caracteres); cadastro 201 ou login 200 | Não |
| `GET /meals?search=arroz` | Busca opcional de até 80 caracteres | Não |
| `GET /meals/categories` | Lista categorias | Não |
| `GET /meals/filter?category=Sopas` | Categoria obrigatória de até 80 caracteres | Não |
| `GET /meals/:id` | Detalhe da receita | Não |
| `GET /favorites`, `POST /favorites` | Lista ou salva `recipeData` | Bearer |
| `DELETE /favorites/:recipeId` | Remove pelo ID local ou `legacy-<id>` | Bearer |
| `GET /done-recipes`, `POST /done-recipes` | Lista por data decrescente ou registra conclusão | Bearer |

`recipeData` contém `recipeId`, `type`, `name`, `image`, `category` e `nationality`; a conclusão aceita `tags` como lista opcional (até 191 caracteres após unir por vírgula). Para uma gravação use, por exemplo, `{"recipeData":{"recipeId":"900001","type":"meal","name":"Sopa de abóbora e gengibre","image":"/receitas/900001.svg","category":"Sopas","nationality":"Brasil"}}`. Os campos são validados, mas o servidor obtém título, imagem, categoria, nacionalidade e tag de categoria pelo catálogo e o usuário pela sessão. Receita ausente: 404; favorito duplicado: 409. O corpo JSON tem limite de 12 kb; erros são objetos com `message`. Origem divergente resulta em 403 e rota desconhecida em 404.

`GET /meals?search=abobora&page=1` e `GET /meals/filter?category=Sopas&page=1` usam `{ items, hasMore }` com até 12 resultados em ordem de ID. Sem `page`, mantêm o array completo para clientes existentes. A busca parcial usa a collation MySQL e escapa curingas. Cartões: `idMeal`, `strMeal`, `strArea`, `strCategory`, `strDescription`, `strMealThumb`, `strTags`. `GET /meals/900001` acrescenta `strInstructions`, `strIngredient1`/`strMeasure1` até 20 pares. Sem vídeo externo no seed. Categoria inexistente: lista vazia. Limite local: 429. Indisponibilidade ou dado inconsistente: 503; timeouts Prisma P1008/P2024: 504.

## Paginação e disponibilidade

`GET /favorites?page=1` e `GET /done-recipes?page=1` retornam `{ items, hasMore }`. Cada página tem até 12 itens; a consulta lê um a mais para decidir se há próxima página. O servidor rejeita páginas repetidas, fracionárias ou fora de 1 a 10.000 com 400. Sem `page`, retorna um array limitado aos 12 primeiros. A ordenação usa data decrescente e ID decrescente para desempate. Inserções e exclusões simultâneas podem deslocar os resultados. `GET /favorites?recipeId=900001` verifica o favorito sem percorrer páginas.

O aviso de espera aparece após 1,5 s nos fluxos com `WaitNotice`. Não há reenvio automático de gravações. Após perda de confirmação, conferir o histórico antes de repetir. `/ready` não verifica o conteúdo do catálogo nem migrações; ausência de resposta não equivale a um 503 explícito.

## Decisões e consequências

- A restrição composta de `FavoriteRecipe` impede duplicar o mesmo favorito por usuário. `DoneRecipe` registra eventos distintos, não um único estado. Um reenvio após perda da resposta pode exigir reconciliação.
- `sessionStorage.progress` agrupa as marcações pelo ID da receita. Posição e nome distinguem porções. A conclusão bem-sucedida remove a entrada; a saída limpa a sessão. Não há sincronização entre dispositivos. Marcações legadas só por nome não são restauradas; mudanças na ordem podem invalidar itens.
- Persistir cada marcação no banco permitiria retomar em outro aparelho, mas exigiria novos contratos, regras de concorrência e migração. Não há essa dependência no fluxo atual.
