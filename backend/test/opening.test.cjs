const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
test('abertura exige exclusão e canal aprovado; consulta e gravação concordam', async (t) => {
  const env = process.env;
  env.NODE_ENV = 'production';
  env.FRONTEND_ORIGIN = 'https://smartcook.example.test';
  env.REGISTRATION_ENABLED = 'true';
  env.ACCOUNT_DELETION_ENABLED = 'true';
  delete env.PRIVACY_CONTACT;
  delete env.PUBLIC_SIGNUP_APPROVED;
  const app = require('../dist/app').default;
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const status = async () =>
    (await fetch(base + '/registration-status')).json();
  const closed = async () => {
    assert.equal((await status()).enabled, false);
    if (env.ACCOUNT_DELETION_ENABLED === 'true')
      assert.deepEqual(await (await fetch(base + '/privacy-contact')).json(), {
        contact: null,
      });
    assert.equal(
      (await fetch(base + '/login/register', { method: 'POST' })).status,
      403,
    );
  };
  await closed();
  env.PRIVACY_CONTACT = 'mailto:invalid';
  env.PUBLIC_SIGNUP_APPROVED = 'true';
  await closed();
  env.PRIVACY_CONTACT = 'dados@example.test';
  env.ACCOUNT_DELETION_ENABLED = 'false';
  await closed();
  env.ACCOUNT_DELETION_ENABLED = 'true';
  env.PUBLIC_SIGNUP_APPROVED = 'false';
  await closed();
  env.PUBLIC_SIGNUP_APPROVED = 'true';
  assert.equal((await status()).enabled, true);
  assert.deepEqual(await (await fetch(base + '/privacy-contact')).json(), {
    contact: env.PRIVACY_CONTACT,
  });
});
