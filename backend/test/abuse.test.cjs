const { test } = require('node:test');
const assert = require('node:assert/strict');
const { limit } = require('../dist/http');
test('teto agregado independe de IP e libera na próxima janela', (t) => {
  let now = 1000;
  t.mock.method(Date, 'now', () => now);
  const apply = limit(2, 3);
  let retry = 0;
  const hit = (ip) =>
    apply(
      { ip },
      {
        set(k, v) {
          assert.equal(k, 'Retry-After');
          retry = Number(v);
        },
      },
      () => {},
    );
  hit('a');
  hit('a');
  assert.throws(() => hit('a'), { status: 429 });
  hit('b');
  assert.throws(() => hit('c'), { status: 429 });
  assert.equal(retry, 60);
  now += 60000;
  hit('c');
  hit('a');
});
