const { test } = require('node:test');
const assert = require('node:assert/strict');
const auth = require('../dist/services/authService');
const db = require('../dist/database/prismaClient').default;
test('scrypt: dois lugares e recusa imediata sem fila', async (t) => {
  assert.equal(process.env.NODE_ENV, 'test');
  assert.match(
    process.env.DATABASE_URL,
    /^mysql:\/\/[^/]*@127\.0\.0\.1:3306\/recipes_test$/,
  );
  t.after(() => db.$disconnect());
  const prefix = require('node:crypto').randomUUID();
  const results = await Promise.allSettled(
    [1, 2, 3].map((i) =>
      auth.registerUser(`${prefix}${i}@example.test`, 'test-only-123'),
    ),
  );
  assert.equal(results.filter((x) => x.status === 'fulfilled').length, 2);
  assert.equal(results[2].reason.status, 503);
  await auth.registerUser(`${prefix}@example.test`, 'test-only-123');
});
