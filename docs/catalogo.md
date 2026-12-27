# Catálogo, modelo e procedência

O arquivo `backend/prisma/catalog.json` é entrada do seed, não uma segunda fonte da API. Sem banco, a aplicação não substitui a resposta por dados locais do navegador. O servidor entrega o contrato descrito em [arquitetura](arquitetura.md).

## Modelo

- `Category.name` identifica cada grupo. Uma `Recipe` pertence a uma categoria. ID textual estável, nome único, descrição e instruções em texto numerado; uma ilustração local por receita, sem tabela de mídia desnecessária. A ordem de exibição usa o ID, não a posição no JSON.
- `Ingredient` identifica a porção por `(recipeId, position)`; nome e medida textual (quantidade e unidade) acomodam frações e ingredientes repetidos. A exclusão da receita remove suas porções em cascata. O checklist usa posição e nome na sessão da aba.
- `User` tem muitos `FavoriteRecipe` e `DoneRecipe`. As duas coleções preservam instantâneos canônicos. FK para a receita com exclusão restrita e para usuário com exclusão em cascata. Favorito único por usuário e receita; conclusões podem se repetir.
- A migração `20261226000100_catalog` sucede `20260222225615_init` sem reescrevê-la. O ID externo anterior passa para `legacyId`, `recipeId` fica nulo. Não há pareamento por número ou nome. A API apresenta o item anterior como `legacy-<id>`, com imagem local neutra e sem navegação para detalhe; ainda é possível desfavoritar. IDs originais ficam preservados no banco. A API só grava referências locais existentes. As duas colunas são opcionais para a transição: não escrever diretamente nas coleções. Em uma troca de versão, encerrar as sessões antigas e descartar progresso local da versão anterior.

## Carga e reversão

Seguir [laboratório](laboratorio.md). Depois de gerar o Prisma Client, migrar e compilar, no diretório backend, com a conexão do adaptador configurada, executar `npm run seed`. Em uma transação, `prisma/seed.cjs` atualiza por ID, recria as porções na ordem e não apaga contas, coleções nem receitas fora do conjunto. Não reutilizar IDs nem reordenar porções sem avaliar o checklist. A validação de banco limpo exige seis receitas por grupo e 117 porções no total. Para conferir: `SELECT categoryName, COUNT(*) FROM Recipe GROUP BY categoryName;` e `SELECT COUNT(*) FROM Ingredient;`.

Antes de converter uma base, testar backup e restauração em destino isolado e interromper escritas. Não misturar APIs de versões distintas. Se a carga falhar, conferir o estado da migração, corrigir a causa e repetir a carga transacional. DDL não é revertido pelo rollback do seed. Para regressão incompatível manter indisponível, preferir correção adiante ou restaurar o backup em base separada, reconciliar gravações e só então reativar artefatos compatíveis e autorizados. Não reativar o provedor antigo sem autorização. Não usar `migrate reset` nem apagar históricos.

## Conteúdo

24 textos de receitas escritos para o SmartCook com assistência de IA: Sopas 900001–900006, Saladas 900007–900012, Pratos 900013–900018 e Doces 900019–900024. As ilustrações vetoriais em `frontend/public/receitas/` foram desenhadas programaticamente para este projeto com formas geométricas e paletas próprias. `legacy.svg` é marcador de acervo. Sem fotos, fontes incorporadas, textos importados ou mídia licenciada de terceiros. Não é necessário assinar ou atribuir uma API de catálogo. Conteúdo preparado para uso no SmartCook; não se concede aqui licença separada de redistribuição pública. Cabe à titular definir a licença do conteúdo antes de distribuí-lo a terceiros. O campo de licença do pacote não é uma decisão sobre essas obras. Ilustrações estilizadas, não fotografias. Receitas não ensaiadas em cozinha: revisar editorialmente, inclusive medidas e alergênicos, antes da divulgação.
