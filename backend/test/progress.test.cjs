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
process.env.REGISTRATION_ENABLED = 'true';
process.env.ACCOUNT_DELETION_ENABLED = 'true';
const db = require('../dist/database/prismaClient').default;
const server = require('../dist/app').default.listen(0, '127.0.0.1');
after(async () => {
  server.close();
  await db.$disconnect();
});
async function request(path, token, body, method = body ? 'POST' : 'GET') {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  return fetch(`http://127.0.0.1:${server.address().port}${path}`, {
    method,
    headers,
    body: JSON.stringify(body),
  });
}
async function call(path, status, token, body, method = body ? 'POST' : 'GET') {
  const res = await request(path, token, body, method);
  assert.equal(res.status, status, `${method} ${path}: ${res.status}`);
  return status === 204 ? null : res.json();
}
const user = () => ({
  email: randomUUID() + '@example.test',
  password: randomUUID(),
});
const recipeData = {
  type: 'meal',
  recipeId: '900001',
  name: 'Sopa',
  image: '/receitas/900001.svg',
  category: 'Sopas',
  nationality: 'Brasil',
};
const path = `/progress/${recipeData.recipeId}`;
async function session(t) {
  const account = user();
  await call('/login/register', 202, null, account);
  const { token } = await call('/login', 200, null, account);
  t.after(() =>
    call('/account', 204, token, { password: account.password }, 'DELETE'),
  );
  return token;
}

test('conclusão exige revisão mesmo sem progresso', async (t) => {
  const token = await session(t);
  await call('/done-recipes', 400, token, { recipeData });
  for (const revision of [null, '', 'inválida', 1])
    await call('/done-recipes', 400, token, { recipeData, revision });
  await call('/done-recipes', 409, token, {
    recipeData,
    revision: randomUUID(),
  });
  assert.deepEqual(await call('/done-recipes', 200, token), []);
});

test('primeira gravação concorrente com conclusão sem revisão preserva o progresso', async (t) => {
  const token = await session(t);
  const [done, saved] = await Promise.all([
    request('/done-recipes', token, { recipeData }),
    call(path, 200, token, { checked: [0], revision: null }),
  ]);
  assert.ok([400, 409].includes(done.status), `conclusão: ${done.status}`);
  assert.deepEqual(await call(path, 200, token), saved);
  assert.deepEqual(await call('/done-recipes', 200, token), []);
});

test('conclusão preserva progresso incompleto e só registra uma vez a mesma revisão completa sob concorrência', async (t) => {
  const token = await session(t);
  let previous = null;
  for (const checked of [[], [0, 1, 3, 4]]) {
    const saved = await call(path, 200, token, { checked, revision: previous });
    assert.ok(saved.revision);
    await call('/done-recipes', 400, token, {
      recipeData,
      revision: saved.revision,
    });
    assert.deepEqual(await call(path, 200, token), saved);
    assert.deepEqual(await call('/done-recipes', 200, token), []);
    previous = saved.revision;
  }
  const { revision } = await call(path, 200, token, {
    checked: [4, 0, 2, 1, 3],
    revision: previous,
  });
  const finish = () =>
    request('/done-recipes', token, { recipeData, revision });
  const results = await Promise.all([finish(), finish()]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  assert.deepEqual(await call(path, 200, token), {
    checked: [],
    revision: null,
  });
  const history = await call('/done-recipes', 200, token);
  assert.equal(history.length, 1);
  assert.equal(history[0].recipeId, recipeData.recipeId);
});

// Não consumir a cota de exclusões dos testes de /account. Remover apenas
// a fixture gerada neste processo, no banco de testes validado acima.
async function transactionFixture(t) {
  const account = user();
  await call('/login/register', 202, null, account);
  const { id: userId } = await db.user.findUniqueOrThrow({
    where: { email: account.email },
    select: { id: true },
  });
  t.after(() =>
    db.user.delete({ where: { id: userId, email: account.email } }),
  );
  const { token } = await call('/login', 200, null, account);
  return { userId, token };
}

test('atualização e conclusão da mesma revisão têm um único vencedor', async (t) => {
  const { token } = await transactionFixture(t);
  const { revision } = await call(path, 200, token, {
    checked: [0, 1, 2, 3, 4],
    revision: null,
  });
  const checked = [0, 1];
  const [edit, finish] = await Promise.all([
    request(path, token, { checked, revision }),
    request('/done-recipes', token, { recipeData, revision }),
  ]);
  const saved = await call(path, 200, token);
  const history = await call('/done-recipes', 200, token);
  if (edit.status === 200) {
    assert.equal(finish.status, 409);
    assert.deepEqual(saved, await edit.json());
    assert.deepEqual(saved.checked, checked);
    assert.ok(saved.revision && saved.revision !== revision);
    assert.deepEqual(history, []);
  } else {
    assert.equal(edit.status, 409);
    assert.equal(finish.status, 201);
    assert.deepEqual(saved, { checked: [], revision: null });
    assert.equal(history.length, 1);
    assert.equal(history[0].recipeId, recipeData.recipeId);
  }
});

test('erro ao inserir histórico reverte a remoção do preparo', async (t) => {
  const { userId, token } = await transactionFixture(t);
  const saved = await call(path, 200, token, {
    checked: [0, 1, 2, 3, 4],
    revision: null,
  });
  // Só no laboratório: provocar uma colisão real de chave na escrita do
  // histórico, sem alterar o schema nem expor um parâmetro extra na API.
  const { id } = await db.doneRecipe.create({
    data: { ...recipeData, userId },
  });
  const before = await call('/done-recipes', 200, token);
  const { add } = require('../dist/services/doneService');
  await assert.rejects(add(userId, { ...recipeData, id }, saved.revision), {
    code: 'P2002',
  });
  assert.deepEqual(await call(path, 200, token), saved);
  assert.deepEqual(await call('/done-recipes', 200, token), before);
});

test('progresso: duas sessões, isolamento, conflito, conclusão e exclusão', async () => {
  const a = user(),
    b = user();
  for (const u of [a, b]) await call('/login/register', 202, null, u);
  const login = async (u) => (await call('/login', 200, null, u)).token;
  const A = await login(a),
    B = await login(b);
  await call(path, 401);
  const empty = { checked: [], revision: null };
  assert.deepEqual(await call(path, 200, A), empty);
  const changes = { checked: [0, 4], revision: null };
  for (const bad of [
    { ...changes, userId: 'other' },
    { ...changes, checked: [5] },
    { ...changes, checked: [0, 0] },
    { ...changes, checked: ['0'] },
  ])
    await call(path, 400, A, bad);
  const saved = await call(path, 200, A, changes);
  assert.deepEqual(saved.checked, [0, 4]);
  assert.ok(saved.revision);
  const other = await login(a);
  assert.deepEqual(await call(path, 200, other), saved);
  assert.deepEqual(await call(path, 200, B), empty);
  await call(path, 409, B, saved);
  await call(path, 409, A, changes);
  const own = await call(path, 200, B, { ...changes, checked: [1] });
  const complete = await call(path, 200, other, {
    checked: [0, 1, 2, 3, 4],
    revision: saved.revision,
  });
  await call('/done-recipes', 400, A, { recipeData });
  await call('/done-recipes', 409, B, {
    recipeData,
    revision: complete.revision,
  });
  await call('/done-recipes', 409, A, { recipeData, revision: saved.revision });
  await call('/done-recipes', 201, other, {
    recipeData,
    revision: complete.revision,
  });
  await call('/done-recipes', 409, A, {
    recipeData,
    revision: complete.revision,
  });
  assert.deepEqual(await call(path, 200, A), empty);
  assert.deepEqual(await call(path, 200, B), own);
  assert.equal((await call('/done-recipes', 200, A)).length, 1);
  assert.deepEqual(await call('/done-recipes', 200, B), []);
  await call(path, 200, A, changes);
  const { id: userId } = await db.user.findUniqueOrThrow({
    where: { email: a.email },
  });
  await call('/account', 204, other, { password: a.password }, 'DELETE');
  await call(path, 401, A);
  await call(path, 401, other);
  assert.equal(await db.progress.count({ where: { userId } }), 0);
  assert.deepEqual(await call(path, 200, B), own);
  await call('/account', 204, B, { password: b.password }, 'DELETE');
});
