const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../dist/app').default;
const auth = require('../dist/services/authService');

test('cadastro exige opt-in explícito, com ou sem Origin', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const register = t.mock.method(auth, 'registerUser', async () => ({}));
  const login = t.mock.method(auth, 'loginRequest', async () => ({}));
  const post = (path, headers = {}) =>
    fetch(`http://127.0.0.1:${server.address().port}/login${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify({
        email: 'test@example.test',
        password: 'test-only-123',
      }),
    });
  const status = async () =>
    (
      await fetch(
        `http://127.0.0.1:${server.address().port}/registration-status`,
      )
    ).json();
  delete process.env.REGISTRATION_ENABLED;
  delete process.env.ACCOUNT_DELETION_ENABLED;
  assert.deepEqual(await status(), { enabled: false, deletion: false });
  assert.equal((await post('/register')).status, 403);
  assert.equal((await post('')).status, 200);
  assert.equal(login.mock.callCount(), 1);
  for (const value of ['', 'false', '1', 'TRUE', 'true ']) {
    process.env.REGISTRATION_ENABLED = value;
    const res = await post('/register', {
      Origin: process.env.FRONTEND_ORIGIN,
    });
    assert.equal(res.status, 403);
    assert.equal((await res.json()).message, 'Cadastro desativado.');
  }
  assert.equal(register.mock.callCount(), 0);
  process.env.REGISTRATION_ENABLED = 'true';
  process.env.PUBLIC_SIGNUP_APPROVED = 'true';
  process.env.PRIVACY_CONTACT = 'suporte@example.test';
  assert.deepEqual(await status(), { enabled: false, deletion: false });
  process.env.ACCOUNT_DELETION_ENABLED = 'true';
  assert.equal((await post('/register')).status, 202);
  assert.equal(register.mock.callCount(), 1);
  assert.deepEqual(await status(), { enabled: true, deletion: true });
  for (let i = 7; i < 12; i++)
    assert.equal((await post('/register')).status, 202);
  const limited = await post('/register');
  assert.equal(limited.status, 429);
  assert.ok(limited.headers.has('Retry-After'));
  for (let i = 14; i < 25; i++) assert.equal((await post('')).status, 200);
  assert.equal((await post('')).status, 429);
});
