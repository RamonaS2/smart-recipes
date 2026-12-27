require('dotenv/config');
const assert = require('node:assert/strict');
const db = require('../dist/database/prismaClient').default;
const catalog = require('./catalog.json');

async function seed() {
  const categories = new Set(catalog.map((row) => row.categoryName));
  assert.equal(categories.size, 4);
  assert.equal(catalog.length, 24);
  assert.equal(new Set(catalog.map((row) => row.id)).size, 24);
  for (const row of catalog) {
    assert.match(row.id, /^\d{6}$/);
    assert.equal(row.image, `/receitas/${row.id}.svg`);
    assert.ok(
      row.name && row.categoryName && row.description && row.instructions,
    );
    assert.ok(row.ingredients.length && row.ingredients.length <= 20);
    assert.ok(row.ingredients.every((x) => x.name && x.measure));
  }
  await db.$transaction(
    async (tx) => {
      for (const name of categories) {
        await tx.category.upsert({
          where: { name },
          create: { name },
          update: {},
        });
      }
      for (const { id, ingredients, ...fields } of catalog) {
        await tx.recipe.upsert({
          where: { id },
          create: { id, ...fields },
          update: fields,
        });
        await tx.ingredient.deleteMany({ where: { recipeId: id } });
        await tx.ingredient.createMany({
          data: ingredients.map((item, index) => ({
            ...item,
            recipeId: id,
            position: index + 1,
          })),
        });
      }
    },
    { timeout: 60000 },
  );
  console.log(
    `${catalog.length} receitas e ${categories.size} categorias sincronizadas.`,
  );
}
seed()
  .catch(() => {
    console.error(
      'Falha no seed. Verifique os dados, a conexão e as migrações.',
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
