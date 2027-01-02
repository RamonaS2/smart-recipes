const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
assert.equal(process.env.NODE_ENV, 'test');
assert.match(
  process.env.DATABASE_URL,
  /^mysql:\/\/[^/]*@127\.0\.0\.1:3306\/recipes_test$/,
);
process.env.PUBLIC_SIGNUP_APPROVED = 'true';
process.env.PRIVACY_CONTACT = 'suporte@example.test';
process.env.ACCOUNT_DELETION_ENABLED = 'true';
process.env.REGISTRATION_ENABLED = 'true';
const app = require('../dist/app').default;
const db = require('../dist/database/prismaClient').default;
const server = app.listen(0, '127.0.0.1');
after(async () => {
  server.close();
  await db.$disconnect();
});
const credentials = () => ({
  email: `${randomUUID()}@example.test`,
  password: randomUUID(),
});
async function call(
  path,
  status,
  token,
  body,
  method = body ? 'POST' : 'GET',
  extra = {},
) {
  const res = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...extra,
    },
    body: JSON.stringify(body),
  });
  assert.equal(res.status, status, path + ' retornou ' + res.status);
  return status === 204 ? null : res.json();
}
const accepted = {
  message:
    'Se o endereço estiver disponível, sua conta foi criada. Entre com sua senha.',
};
async function collectionBody(path, token, recipeData) {
  if (path === '/favorites') return { recipeData };
  const { revision } = await call(
    `/progress/${recipeData.recipeId}`,
    200,
    token,
    {
      checked: [0, 1, 2, 3, 4],
      revision: null,
    },
  );
  return { recipeData, revision };
}
async function signup(user) {
  assert.deepEqual(await call('/login/register', 202, null, user), accepted);
  return call('/login', 200, null, user);
}
test('prontidão distingue processo ativo e banco indisponível', async (t) => {
  assert.deepEqual(await call('/ready', 200), {
    application: 'up',
    database: 'up',
  });
  const probe = t.mock.method(
    require('../dist/database/prismaClient'),
    'checkDatabase',
    async () => {
      throw Error('offline');
    },
  );
  assert.deepEqual(await call('/ready', 503), {
    application: 'up',
    database: 'down',
  });
  assert.equal(probe.mock.callCount(), 1);
  probe.mock.restore();
  await call('/ready', 200);
  await call('/', 200);
});
test('paginação limitada, desempate, filtro e última página', async () => {
  const user = credentials();
  const { token } = await signup(user);
  const { id: userId } = await db.user.findUniqueOrThrow({
    where: { email: user.email },
  });
  const rows = Array.from({ length: 13 }, (_, i) => ({
    userId,
    recipeId: String(900001 + i),
    name: 'Sopa',
    type: 'meal',
    image: `/receitas/${900001 + i}.svg`,
  }));
  for (const [path, table] of [
    ['/favorites', db.favoriteRecipe],
    ['/done-recipes', db.doneRecipe],
  ]) {
    await table.createMany({ data: rows });
    const first = await call(path, 200, token);
    assert.equal(first.length, 12);
    const a = await call(path + '?page=1', 200, token);
    const b = await call(path + '?page=2', 200, token);
    assert.deepEqual(a, { items: first, hasMore: true });
    assert.equal(b.items.length, 1);
    assert.equal(b.hasMore, false);
    assert.equal(new Set([...first, ...b.items].map((x) => x.id)).size, 13);
    assert.deepEqual(await call(path + '?page=3', 200, token), {
      items: [],
      hasMore: false,
    });
    for (const page of ['0', '1.5', '10001', '1&page=2'])
      await call(path + '?page=' + page, 400, token);
    if (path === '/favorites')
      assert.deepEqual(
        await call(path + '?recipeId=' + b.items[0].recipeId, 200, token),
        b.items,
      );
  }
});
test('cadastro não persiste senha legível', async () => {
  const user = credentials();
  assert.deepEqual(await call('/login/register', 202, null, user), accepted);
  const row = await db.user.findUniqueOrThrow({ where: { email: user.email } });
  assert.ok(row.password !== user.password);
});
test('sessão assinada, login, duplicata e validação', async () => {
  const user = credentials();
  const { token } = await signup(user);
  assert.ok(token.split('.').length === 3);
  const different = randomUUID();
  assert.deepEqual(
    await call('/login/register', 202, null, {
      email: user.email.toUpperCase(),
      password: different,
    }),
    accepted,
  );
  await call('/login', 401, null, { ...user, password: different });
  await call('/login', 401, null, { ...user, password: randomUUID() });
  await call('/login/register', 400, null, { ...user, email: [] });
  await call('/login/register', 400, null, { ...user, password: 'curta' });
  const data = await call('/login', 200, null, user);
  assert.deepEqual(Object.keys(data), ['token']);
});
test('rotas privadas exigem sessão', async () => {
  for (const path of ['/favorites', '/done-recipes']) {
    await call(path, 401);
    await call(path, 401, 'invalid');
  }
});
test('origem não autorizada', async () => {
  await call('/', 403, null, undefined, 'GET', {
    Origin: 'https://other.invalid',
  });
});

test('coleções persistem por titular e ignoram identidade externa', async () => {
  const a = credentials(),
    b = credentials();
  const A = (await signup(a)).token,
    B = (await signup(b)).token;
  const recipeData = {
    type: 'meal',
    name: 'Sopa',
    recipeId: '900001',
    category: 'Soup',
    nationality: 'Brazil',
    image: '/receitas/900001.svg',
  };
  for (const path of ['/favorites', '/done-recipes']) {
    const body = await collectionBody(path, A, recipeData);
    await call(path, 400, B, { email: a.email, ...body });
    await call(path, 400, A, {
      ...body,
      recipeData: { ...recipeData, image: 'http://example.invalid' },
    });
    await call(path, 201, A, body);
    assert.deepEqual(await call(path, 200, B), []);
    const again = await call('/login', 200, null, a);
    const rows = await call(path, 200, again.token);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].name, 'Sopa de abóbora e gengibre');
    assert.equal(rows[0].category, 'Sopas');
    assert.ok(!('userId' in rows[0]));
  }
  await call('/favorites', 409, A, { recipeData });
  await call('/favorites/900001', 204, B, undefined, 'DELETE');
  assert.equal((await call('/favorites', 200, A)).length, 1);
  await call('/favorites/900001', 204, A, undefined, 'DELETE');
  assert.deepEqual(await call('/favorites', 200, A), []);
});
test('catálogo: busca, limite, indisponibilidade, tempo e formato', async (t) => {
  const store = require('../dist/database/catalog');
  const actual = store.rows;
  const get = t.mock.method(store, 'rows', actual);
  assert.deepEqual(await call('/meals?search=a%26b', 200), []);
  assert.equal(get.mock.calls[0].arguments[0], 'a&b');
  await call('/meals/123', 404);
  await call('/meals/filter', 400);
  get.mock.mockImplementation(async () => [{}]);
  await call('/meals', 503);
  for (const [code, status] of [
    ['P2024', 504],
    ['P1008', 504],
    ['P1001', 503],
    [null, 503],
  ]) {
    get.mock.mockImplementation(async () => {
      throw Object.assign(Error('interno'), { code });
    });
    const body = await call('/meals', status);
    assert.ok(!body.message.includes('interno'));
  }
});

test('sessão expirada e senha legada não concedem acesso', async () => {
  const user = credentials();
  const row = await db.user.create({ data: user });
  await call('/login', 401, null, user);
  const expired = require('jsonwebtoken').sign({}, process.env.JWT_SECRET, {
    subject: row.id,
    issuer: 'smart-recipes',
    audience: 'web',
    expiresIn: -1,
  });
  await call('/favorites', 401, expired);
});
test('codificação não suportada recebe 415', async () => {
  await call('/login', 415, null, {}, 'POST', {
    'Content-Encoding': 'invalid',
  });
});
test('proxy explícito distingue conexões confiáveis', () => {
  assert.equal(app.get('trust proxy'), false);
  const { trustedProxy } = require('../dist/http');
  assert.equal(typeof trustedProxy, 'function');
  assert.equal(trustedProxy('127.0.0.1')('127.0.0.1', 0), true);
  assert.equal(trustedProxy('127.0.0.1')('127.0.0.1', 1), false);
  assert.equal(trustedProxy('127.0.0.1')('192.0.2.1', 0), false);
  assert.throws(() => trustedProxy('true'));
});
test('detalhe deve caber na coleção', async (t) => {
  const store = require('../dist/database/catalog');
  const meal = await store.detail('900001');
  const get = t.mock.method(store, 'detail', async () => meal);
  const valid = await call('/meals/900001', 200);
  assert.equal(valid.strIngredient1, valid.strIngredient5);
  for (const bad of [
    { name: ' ' },
    { categoryName: ' ' },
    { categoryName: 'x'.repeat(192) },
    { image: 'https://example.invalid' },
    { description: '' },
    { ingredients: [] },
    { instructions: '' },
    { id: '123' },
  ]) {
    get.mock.mockImplementation(async () => ({ ...meal, ...bad }));
    await call('/meals/900001', 503);
  }
  const { token } = await signup(credentials());
  for (const field of ['nationality', 'name', 'category', 'tags']) {
    const data = {
      name: 'Sopa',
      category: 'Sopas',
      nationality: 'Brasil',
      image: valid.strMealThumb,
      type: 'meal',
      recipeId: valid.idMeal,
    };
    data[field] = field === 'tags' ? ['x'.repeat(192)] : ' ';
    await call('/done-recipes', 400, token, {
      recipeData: data,
      revision: randomUUID(),
    });
  }
});
test('corpo excessivo e identificador inválido não chegam ao catálogo', async () => {
  await call('/login', 413, null, { text: 'x'.repeat(13000) });
  await call('/meals/abc', 400);
  await call('/meals?search=a&search=b', 400);
});

test('catálogo relacional: 24 receitas, quatro grupos, busca e páginas', async () => {
  assert.equal(await db.recipe.count(), 24);
  const all = await call('/meals', 200);
  assert.equal(all.length, 24);
  const categories = await call('/meals/categories', 200);
  assert.equal(categories.length, 4);
  const ids = new Set();
  for (const { strCategory } of categories) {
    const rows = await call(
      '/meals/filter?category=' + encodeURIComponent(strCategory),
      200,
    );
    assert.equal(rows.length, 6);
    for (const row of rows) {
      assert.equal(row.strCategory, strCategory);
      ids.add(row.idMeal);
    }
  }
  assert.equal(ids.size, 24);
  assert.deepEqual(
    (await call('/meals?search=ABOBORA', 200)).map((x) => x.idMeal),
    ['900001'],
  );
  for (const s of ['%25', '_', '%5C', 'vazio'])
    assert.deepEqual(await call('/meals?search=' + s, 200), []);
  const a = await call('/meals?page=1', 200),
    b = await call('/meals?page=2', 200);
  assert.equal(a.hasMore, true);
  assert.equal(b.hasMore, false);
  assert.equal(a.items.length, 12);
  assert.deepEqual([...a.items, ...b.items], all);
  await call('/meals?page=0', 400);
  await call('/meals/filter?category=Sopas&page=0', 400);
  for (const row of all) {
    const meal = await call('/meals/' + row.idMeal, 200);
    assert.equal(meal.strMeal, row.strMeal);
    assert.ok(meal.strDescription && meal.strInstructions.includes('2. '));
    assert.equal(meal.strMealThumb, `/receitas/${row.idMeal}.svg`);
    assert.ok(
      meal.strIngredient1 &&
        meal.strMeasure1 &&
        meal.strIngredient2 &&
        meal.strMeasure2,
    );
  }
});

test('integridade: referências, restrição de remoção, legado e cascatas', async () => {
  const user = credentials();
  const { token } = await signup(user);
  const { id: userId } = await db.user.findUniqueOrThrow({
    where: { email: user.email },
  });
  const row = {
    userId,
    type: 'meal',
    name: 'Antiga',
    image: 'https://example.invalid',
  };
  for (const [table, path] of [
    [db.favoriteRecipe, '/favorites'],
    [db.doneRecipe, '/done-recipes'],
  ]) {
    await assert.rejects(table.create({ data: { ...row, recipeId: '404' } }), {
      code: 'P2003',
    });
    await table.create({ data: { ...row, legacyId: '900001' } });
    const [item] = await call(path, 200, token);
    assert.equal(item.image, '/receitas/legacy.svg');
    assert.equal(item.recipeId, 'legacy-900001');
    const recipeData = {
      ...row,
      category: 'Sopas',
      nationality: 'Brasil',
      recipeId: '404',
      image: '/receitas/404.svg',
    };
    await call(path, 404, token, { recipeData });
    const body = await collectionBody(path, token, {
      ...recipeData,
      recipeId: '900001',
      image: '/receitas/900001.svg',
    });
    await call(path, 201, token, body);
    assert.equal((await call(path, 200, token)).length, 2);
  }
  await assert.rejects(db.recipe.delete({ where: { id: '900001' } }), {
    code: 'P2003',
  });
  await call('/favorites/legacy-900001', 204, token, undefined, 'DELETE');
  assert.equal((await call('/favorites', 200, token))[0].recipeId, '900001');
  await db.user.delete({ where: { id: userId } });
  for (const table of [db.doneRecipe, db.favoriteRecipe])
    assert.equal(await table.count({ where: { userId } }), 0);
});

test('exclusão autenticada exige senha e invalida todas as sessões e coleções', async () => {
  const u = credentials(),
    { token } = await signup(u);
  const { token: second } = await call('/login', 200, null, u);
  const userId = (
    await db.user.findUniqueOrThrow({ where: { email: u.email } })
  ).id;
  const recipeData = {
    type: 'meal',
    recipeId: '900001',
    name: 'Sopa',
    image: '/receitas/900001.svg',
    category: 'Sopas',
    nationality: 'Brasil',
  };
  for (const path of ['/favorites', '/done-recipes'])
    await call(path, 201, token, await collectionBody(path, token, recipeData));
  const remove = (status, t, body) =>
    call('/account', status, t, body, 'DELETE');
  delete process.env.ACCOUNT_DELETION_ENABLED;
  await remove(403, token, { password: u.password });
  process.env.ACCOUNT_DELETION_ENABLED = 'true';
  await remove(401, null, { password: u.password });
  await remove(400, token, { password: u.password, userId: randomUUID() });
  await remove(403, token, { password: randomUUID() });
  await call('/favorites', 200, second);
  await remove(204, token, { password: u.password });
  await call('/favorites', 401, second);
  await call('/done-recipes', 401, token);
  for (const t of [db.favoriteRecipe, db.doneRecipe])
    assert.equal(await t.count({ where: { userId } }), 0);
  assert.equal(await db.user.count({ where: { id: userId } }), 0);
});
test('limite real de catálogo responde 429 sem expor detalhes', async () => {
  for (let n = 0; n <= 100; n++) {
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/meals/categories`,
    );
    if (response.status === 429) {
      assert.ok(Number(response.headers.get('retry-after')) > 0);
      return;
    }
    assert.equal(response.status, 200);
  }
  assert.fail('sem limite');
});
