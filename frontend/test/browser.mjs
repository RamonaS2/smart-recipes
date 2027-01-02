import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { preview } from 'vite';
const require = createRequire(import.meta.url);
assert.equal(process.env.NODE_ENV, 'test');
assert.equal(process.env.VITE_API_URL, 'http://127.0.0.1:3001');
assert.match(
  process.env.DATABASE_URL,
  /^mysql:\/\/[^/]*@127\.0\.0\.1:3306\/recipes_test$/,
);
delete process.env.PRIVACY_CONTACT;
delete process.env.PUBLIC_SIGNUP_APPROVED;
process.env.REGISTRATION_ENABLED = 'true';
process.env.ACCOUNT_DELETION_ENABLED = 'true';
const api = require('../../backend/dist/app').default;
const firstMeal = 'Sopa de abóbora e gengibre';
const server = api.listen(3001, '127.0.0.1');
const front = await preview({
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
});
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.setDefaultTimeout(4500);
const errors = [];
let publicBearer = false;
page.on('request', (request) => {
  if (
    new URL(request.url()).pathname.startsWith('/meals') &&
    request.headers().authorization
  )
    publicBearer = true;
});
page.on('console', (msg) => {
  if (msg.text().startsWith('axe ')) console.log('incomplete', msg.text());
});
page.on('pageerror', (err) => errors.push(err.name));
const root = 'http://127.0.0.1:4173';
await page.route('**/*', (route) => {
  const u = new URL(route.request().url());
  if (u.hostname === '127.0.0.1') return route.continue();
  errors.push('Requisição externa: ' + u.hostname);
  return route.abort();
});
async function formCheck() {
  const fields = page.locator('form input');
  assert.ok(await page.locator('form button[type=submit]').isDisabled());
  await page.keyboard.press('Tab');
  if (await page.getByRole('link', { name: 'Explorar sem conta' }).count())
    await page.keyboard.press('Tab');
  assert.ok(
    await fields
      .first()
      .evaluate(
        (el) =>
          el === document.activeElement &&
          getComputedStyle(el).outlineStyle === 'solid',
      ),
  );
  for (const field of await fields.all()) {
    const colors = await field.evaluate((el) => [
      getComputedStyle(el, '::placeholder').color,
      getComputedStyle(el).backgroundColor,
      getComputedStyle(el).borderTopColor,
    ]);
    console.log('form', colors);
    assert.equal(colors[0], 'rgb(85, 91, 100)');
  }
}
async function historyDates() {
  for (const [timezoneId, expected] of [
    ['UTC', '02/01/2026'],
    ['America/Sao_Paulo', '01/01/2026'],
  ]) {
    const other = await browser.newPage({ timezoneId });
    try {
      const entries = await page.evaluate(() => Object.entries(sessionStorage));
      await other.addInitScript((items) => {
        for (const [k, v] of items) sessionStorage.setItem(k, v);
      }, entries);
      await other.route('**/*', (route) =>
        new URL(route.request().url()).hostname === '127.0.0.1'
          ? route.continue()
          : route.abort(),
      );
      await other.goto(root + '/done-recipes');
      await other
        .getByText(expected, { exact: true })
        .first()
        .waitFor({ timeout: 4500 });
      assert.equal(await other.getByText(expected, { exact: true }).count(), 1);
      console.log('data', timezoneId, expected);
    } finally {
      await other.close();
    }
  }
}
async function audit(name) {
  const viewport = page.viewportSize();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `${name}: ${width}`,
    );
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    name + ' a 200%',
  );
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));
  await page.setViewportSize(viewport);
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  assert.ok(
    await page.evaluate(() => {
      const footer = document.querySelector('footer');
      if (!footer) return true;
      const last = Array.from(document.querySelectorAll('main button')).at(-1);
      return (
        !last ||
        last.getBoundingClientRect().bottom <=
          footer.getBoundingClientRect().top + 1
      );
    }),
    name + ' rodapé',
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const issues = await page.evaluate(async () => {
    const r = await window.axe.run();
    console.info(
      'axe',
      JSON.stringify(
        r.incomplete.map((rule) => [rule.id, rule.nodes.map((n) => n.target)]),
      ),
    );
    return r.violations.map((v) => [
      v.id,
      v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
    ]);
  });
  console.log(name, JSON.stringify(issues));
  assert.deepEqual(issues, []);
  await page.evaluate(async () => {
    await Promise.all(
      Array.from(document.images, (img) => {
        img.loading = 'eager';
        return img.decode();
      }),
    );
  });
  await page.screenshot({ path: `${name}.png`, animations: 'disabled' });
}
try {
  // Instalar antes de criar a sessão: não trocar o relógio com timers ativos.
  await page.clock.install();
  await page.goto(root + '/');
  await page.getByRole('link', { name: 'Explorar sem conta' }).click();
  await page.getByText(firstMeal).waitFor();
  assert.equal(await page.getByText('Perfil').count(), 0);
  await audit('visitante');
  await page.locator('[aria-label^="Ver Receita Completa"]').first().click();
  await page.getByText('Modo de Preparo').waitFor();
  assert.equal(await page.getByLabel('Favoritar receita').count(), 0);
  assert.equal(await page.evaluate(() => sessionStorage.length), 0);
  await page.goto(root + '/meals/900001/in-progress');
  await page.waitForURL(root + '/');
  await page.goto(root + '/privacy');
  await page
    .getByRole('heading', { name: 'Privacidade no SmartCook' })
    .waitFor();
  await page.getByText('Canal privado ainda não disponível.').waitFor();
  await page
    .getByText(
      'Ramona Bandeira — desenvolvedora e responsável pelo tratamento de dados do SmartCook, projeto pessoal e não comercial.',
      { exact: true },
    )
    .waitFor();
  assert.equal(await page.getByText(/até 30 dias após a resolução/).count(), 0);
  assert.equal(await page.locator('a[href^="mailto:"]').count(), 0);
  process.env.PRIVACY_CONTACT = 'atendimento@example.test';
  process.env.PUBLIC_SIGNUP_APPROVED = 'true';
  await page.reload();
  await page.locator('a[href="mailto:atendimento@example.test"]').waitFor();
  await page.getByText(/até 30 dias após a resolução/).waitFor();
  await audit('privacidade');
  await page.goto(root + '/profile');
  await page.waitForURL(root + '/');
  assert.equal(await page.title(), 'SmartCook');
  assert.match(await page.locator('body').innerText(), /SmartCook/);
  await formCheck();
  await audit('login');
  await page.getByRole('link', { name: 'Criar conta' }).click();
  await page.waitForURL('**/register');
  await page.locator('form').waitFor();
  assert.ok(
    await page
      .getByRole('heading', { name: 'Criar Conta' })
      .evaluate((title) => title === document.activeElement),
    'O título deve receber o foco antes do primeiro Tab no cadastro',
  );
  await formCheck();
  await page.getByText(/não verificamos se o e-mail é seu/i).waitFor();
  await page
    .getByText(/perder o acesso e não conseguir excluir a conta/i)
    .waitFor();
  await audit('cadastro');
  const fields = page.locator('input');
  await fields.first().fill('abc..def@example.test');
  await page.getByText('Informe um e-mail válido.').waitFor();
  await fields.nth(1).fill('curta');
  await page.getByText(/Use de 12 a 128/).waitFor();
  await fields.last().fill('outra');
  await page.getByText('As senhas não coincidem.').waitFor();
  const pass = randomUUID();
  const email = `ana.silva+${randomUUID()}@example.test`;
  for (const [i, x] of [email, pass, pass].entries())
    await fields.nth(i).fill(x);
  const registerURL = 'http://127.0.0.1:3001/login/register';
  let attempts = 0;
  await page.route(registerURL, async (route) => {
    attempts++;
    await new Promise((resolve) => setTimeout(resolve, 2200));
    await route.fulfill({ status: 503, body: 'offline' });
  });
  await fields.last().press('Enter');
  await page.getByText(/iniciando/).waitFor();
  await page.getByText(/temporariamente/).waitFor();
  assert.equal(attempts, 1);
  assert.equal(await fields.first().inputValue(), email);
  await page.unroute(registerURL);
  await page.route(registerURL, (route) =>
    route.fulfill({ status: 201, body: 'not JSON' }),
  );
  await fields.last().press('Enter');
  await page.getByText(/temporariamente/).waitFor();
  await page.unroute(registerURL);
  await page.route(registerURL, (r) =>
    r.fulfill({ status: 429, json: { message: 'interno' } }),
  );
  await fields.last().press('Enter');
  await page.getByText(/Limite temporário/).waitFor();
  await page.unroute(registerURL);
  const registered = page.waitForResponse(registerURL);
  await fields.last().press('Enter');
  assert.equal((await registered).status(), 202);
  await page.getByText(/Se o endereço estiver disponível/).waitFor();
  assert.equal(
    await page.evaluate(() => sessionStorage.getItem('access')),
    null,
  );
  await page.getByRole('link', { name: 'Entrar' }).click();
  await fields.first().fill(email);
  await fields.last().fill(pass);
  await fields.last().press('Enter');
  await page.waitForURL('**/meals');
  await page.getByText(firstMeal).waitFor();
  assert.match(await page.locator('header').innerText(), /SmartCook/);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const lastCategory = await page
      .getByRole('button', { name: 'Sopas' })
      .boundingBox();
    assert.ok(
      lastCategory.x + lastCategory.width <= width,
      `Categorias visíveis em ${width}`,
    );
    await audit('catalogo' + width);
  }
  await page.getByRole('button', { name: 'Próxima' }).click();
  await page.getByText('Página 2').waitFor();
  await page.getByText('Arroz de ervas e castanhas').waitFor();
  await audit('catalogo-pagina2');
  await page.getByRole('button', { name: 'Anterior' }).click();
  await page.getByText(firstMeal).waitFor();
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));
  const search = page.getByRole('searchbox');
  await search.fill('abobora');
  await search.press('Enter');
  await page.getByText('1 resultado', { exact: true }).waitFor();
  await page.getByText(firstMeal).waitFor();
  await page.route('**/meals?search=falha*', (route) =>
    route.fulfill({ status: 503, json: { message: 'indisponível' } }),
  );
  for (const [query, text] of [
    ['vazio', 'Nenhuma receita'],
    ['falha', 'indisponível'],
  ]) {
    await search.fill(query);
    await search.press('Enter');
    await page.getByText(text, { exact: false }).first().waitFor();
  }
  await page.getByRole('button', { name: 'Sopas' }).click();
  await page.getByText('6 resultados').waitFor();
  await page.getByText('Ver Receita Completa').first().press('Enter');
  const fav = page.getByRole('button', { name: 'Favoritar receita' });
  await fav.waitFor();
  await page.getByText(/Duas tigelas/).waitFor();
  assert.equal(
    await page
      .getByRole('heading', { name: 'Modo de Preparo', exact: true })
      .count(),
    1,
  );
  await audit('detalhe');
  await fav.click();
  await page.locator('[aria-pressed=true]:enabled').waitFor();
  await page.getByText('Iniciar Receita').click();
  const items = page.getByRole('checkbox');
  const finish = page.locator('main button').last();
  const progress = async (percent) => {
    await page.getByText(`${percent}%`, { exact: true }).waitFor();
    assert.equal(await finish.isEnabled(), percent === 100);
  };
  await progress(0);
  assert.equal(
    await page.getByRole('checkbox', { name: /refogar/ }).count(),
    1,
  );
  assert.equal(
    await page.getByRole('checkbox', { name: /finalizar/ }).count(),
    1,
  );
  await audit('preparo');
  await page.getByText(/Voltar/).focus();
  await page.keyboard.press('Tab');
  assert.ok(
    await items
      .first()
      .evaluate(
        (el) =>
          el === document.activeElement &&
          getComputedStyle(el).outlineStyle !== 'none',
      ),
  );
  await page.keyboard.press('Space');
  assert.equal(await items.last().isChecked(), false, 'Porções independentes');
  await progress(20);
  await page.getByText('Salvo na conta').waitFor();
  assert.equal(
    await page.evaluate(() => sessionStorage.getItem('progress')),
    null,
  );
  const fresh = await browser.newPage({
    viewport: { width: 768, height: 900 },
  });
  fresh.setDefaultTimeout(6000);
  await fresh.route('**/*', (r) =>
    new URL(r.request().url()).hostname === '127.0.0.1'
      ? r.continue()
      : r.abort(),
  );
  await fresh.goto(root + '/');
  await fresh.locator('#email').fill(email);
  await fresh.locator('#password').fill(pass);
  await fresh.locator('#password').press('Enter');
  await fresh.waitForURL('**/meals');
  await fresh.goto(root + '/favorite-recipes');
  await fresh.getByText(firstMeal).waitFor();
  await fresh.goto(page.url());
  await fresh.getByText('20%', { exact: true }).waitFor();
  assert.ok(await fresh.getByRole('checkbox').first().isChecked());
  // Conflito real: outra aba alterou e restaurou o item, mudando a revisão.
  for (const pct of [40, 20]) {
    await fresh.getByRole('checkbox').nth(1).click();
    await fresh.getByText(`${pct}%`, { exact: true }).waitFor();
  }
  await items.nth(2).click();
  await page
    .getByRole('alert')
    .filter({ hasText: /outra sessão/ })
    .waitFor();
  assert.equal(await page.getByText('Salvo na conta').count(), 0);
  await fresh.close();
  await page.reload();
  await progress(20);
  const progressUrl = 'http://127.0.0.1:3001/progress/900001';
  await page.route(progressUrl, (r) => r.abort());
  await items.nth(2).click();
  await page
    .getByRole('alert')
    .filter({ hasText: /conexão/ })
    .waitFor();
  assert.equal(await page.getByText('Salvo na conta').count(), 0);
  await page.unroute(progressUrl);
  await page.reload();
  await progress(20);
  assert.ok(await items.first().isChecked());
  assert.equal(await items.count(), 5);
  // A interface só confirma a marcação depois da escrita no servidor.
  async function mark(index, expected) {
    const box = items.nth(index);
    assert.equal(await box.isChecked(), !expected);
    const response = page.waitForResponse(
      (r) =>
        r.url().endsWith('/progress/900001') && r.request().method() === 'POST',
    );
    await box.click();
    const saved = await response;
    assert.equal(saved.status(), 200);
    assert.equal((await saved.json()).checked.includes(index), expected);
    await page.getByText('Salvo na conta', { exact: true }).waitFor();
    assert.equal(await box.isChecked(), expected);
  }
  for (let i = 1; i < 5; i++) await mark(i, true);
  await progress(100);
  await mark(0, false);
  await progress(80);
  await mark(0, true);
  await progress(100);
  await audit('completo');
  const prepareURL = page.url();
  const endpoint = 'http://127.0.0.1:3001/done-recipes';
  // Uma confirmação da conta anterior não pode apagar marcações da nova sessão.
  const before = await page.evaluate(() => sessionStorage.getItem('access'));
  await page.route(endpoint, async (route) => {
    await page.evaluate(() => {
      sessionStorage.setItem('access', sessionStorage.getItem('access') + 'x');
      sessionStorage.setItem('email', 'outra@example.test');
      sessionStorage.setItem('progress', JSON.stringify({ 900001: ['nova'] }));
    });
    await route.fulfill({ status: 201, json: { recipeId: '900001' } });
  });
  const originalProgress = await page.evaluate(() =>
    sessionStorage.getItem('progress'),
  );
  await finish.click();
  await page.getByRole('alert').waitFor();
  assert.equal(
    await page.evaluate(() => sessionStorage.getItem('progress')),
    JSON.stringify({ 900001: ['nova'] }),
  );
  await page.unroute(endpoint);
  await page.evaluate(
    ([access, email, progress]) => {
      sessionStorage.setItem('access', access);
      sessionStorage.setItem('email', email);
      sessionStorage.setItem('progress', progress);
    },
    [before, email, originalProgress],
  );
  await page.reload();
  await progress(100);
  await page.route(endpoint, (route) => route.abort());
  await finish.click();
  await page.getByRole('alert').waitFor();
  await page.unroute(endpoint);
  await page.getByText('Tentar novamente').click();
  await progress(100);
  await finish.click();
  await page.getByText(firstMeal).waitFor();
  await page.waitForURL('**/done-recipes');
  await audit('historico');
  async function keyboardCard(path) {
    const card = page.getByRole('button', { name: firstMeal, exact: true });
    await card.focus();
    await page.keyboard.press('Enter');
    await page.waitForURL('**/meals/900001');
    await page.getByRole('heading', { name: firstMeal }).waitFor();
    await page.goto(root + path);
    await card.waitFor();
  }
  await keyboardCard('/done-recipes');
  await page.goto(prepareURL);
  await progress(0);
  await page.goto(root + '/favorite-recipes');
  await page.getByText(firstMeal).waitFor();
  await audit('favoritos');
  await keyboardCard('/favorite-recipes');
  await page.getByRole('button', { name: firstMeal, exact: true }).focus();
  await page.keyboard.press('Tab');
  const removeButton = page.getByRole('button', {
    name: `Remover dos favoritos: ${firstMeal}`,
  });
  assert.ok(
    await removeButton.evaluate(
      (el) =>
        el === document.activeElement &&
        getComputedStyle(el).outlineStyle === 'solid',
    ),
  );
  await page.keyboard.press('Space');
  await page.getByText('Ainda não tem receitas favoritas.').waitFor();
  const db = require('../../backend/dist/database/prismaClient').default;
  const { id: userId } = await db.user.findUniqueOrThrow({ where: { email } });
  // O mesmo número externo não dá acesso à receita local.
  await db.favoriteRecipe.create({
    data: {
      userId,
      legacyId: '900001',
      type: 'meal',
      name: 'Receita antiga',
      image: 'https://example.invalid/old.jpg',
    },
  });
  await page.reload();
  await page.getByText('Acervo anterior').waitFor();
  assert.ok(
    await page
      .getByRole('button', { name: 'Receita antiga', exact: true })
      .isDisabled(),
  );
  const previousImage = page.getByRole('img', { name: 'Receita antiga' });
  assert.equal(await previousImage.getAttribute('src'), '/receitas/legacy.svg');
  await previousImage.click();
  assert.equal(page.url(), root + '/favorite-recipes');
  await page.getByTitle('Remover dos favoritos').click();
  await page.getByText('Ainda não tem receitas favoritas.').waitFor();
  assert.equal(await db.favoriteRecipe.count({ where: { userId } }), 0);
  const recipes = await db.recipe.findMany({
    take: 13,
    orderBy: { id: 'asc' },
  });
  const data = recipes.map(({ id, name, image, categoryName }) => ({
    userId,
    type: 'meal',
    recipeId: id,
    name,
    image,
    category: categoryName,
    nationality: 'Brasil',
  }));
  await db.favoriteRecipe.createMany({ data });
  // Conferir o mesmo evento real nos dois fusos antes de popular a paginação.
  const instant = new Date('2026-01-02T01:30:00.000Z');
  const changed = await db.doneRecipe.updateMany({
    where: { userId },
    data: { doneDate: instant },
  });
  assert.equal(changed.count, 1);
  await historyDates();
  await db.doneRecipe.createMany({
    data: data.map((row) => ({
      ...row,
      doneDate: new Date('2026-01-02T01:30:00.000Z'),
    })),
  });
  for (const path of ['/done-recipes', '/favorite-recipes']) {
    await page.goto(root + path);
    const next = page.getByRole('button', { name: 'Próxima' });
    const previous = page.getByRole('button', { name: 'Anterior' });
    await next.waitFor();
    await audit(path === '/done-recipes' ? 'historico1440' : 'favoritos1440');
    await next.click();
    await page.getByText('Página 2').waitFor();
    assert.ok(await next.isDisabled());
    await previous.click();
    await page.getByText('Página 1').waitFor();
    assert.ok(await previous.isDisabled());
  }
  await page.getByRole('button', { name: 'Próxima' }).click();
  await page.getByText('Página 2').waitFor();
  await audit('pagina2');
  await page.getByTitle('Remover dos favoritos').click();
  await page.getByText('Página 2').waitFor({ state: 'hidden' });
  await page.getByTitle('Remover dos favoritos').first().waitFor();
  assert.equal(await page.getByTitle('Remover dos favoritos').count(), 12);
  await page.goto(root + '/profile');
  assert.equal(await page.locator('h2').innerText(), 'Ana Silva');
  assert.ok(!(await page.locator('main').innerText()).includes(email));
  await audit('perfil');
  await page.setViewportSize({ width: 390, height: 844 });
  await audit('perfil390');
  await page.evaluate(
    (mail) => sessionStorage.setItem('email', mail),
    randomUUID() + '@example.test',
  );
  await page.reload();
  assert.equal(await page.locator('h2').innerText(), 'Minha conta');
  await page.evaluate((mail) => sessionStorage.setItem('email', mail), email);
  await page.getByText(/Sair/i).click();
  await page.waitForURL(root + '/');
  // Ao mudar de formulário, a resposta de login anterior perde a validade.
  const loginURL = 'http://127.0.0.1:3001/login';
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route(loginURL, async (route) => {
    const response = await route.fetch();
    await gate;
    await route.fulfill({ response });
  });
  await fields.first().fill(email);
  await fields.last().fill(pass);
  const sent = page.waitForRequest(loginURL);
  await fields.last().press('Enter');
  await sent;
  await page.getByText('Criar conta').click();
  await page.waitForURL('**/register');
  const returned = page.waitForResponse(loginURL);
  release();
  assert.equal((await returned).status(), 200);
  await page.waitForLoadState('networkidle');
  assert.equal(
    await page.evaluate(() => sessionStorage.getItem('access')),
    null,
  );
  await page.unroute(loginURL);
  await page.getByText('Fazer Login').click();
  await page.waitForURL(root + '/');
  await page.getByRole('button', { name: 'Entrar' }).waitFor();
  await fields.first().fill(email);
  await fields.last().fill(pass);
  await fields.last().press('Enter');
  await page.waitForURL('**/meals');
  assert.equal(publicBearer, false);
  const active = await page.evaluate(() => Object.entries(sessionStorage));
  assert.ok(active.some(([key]) => key === 'access'));
  await page.reload();
  await page.getByText(firstMeal).first().waitFor();
  await page.goto(root + '/profile');
  await page.getByText('Excluir minha conta').waitFor();
  await page.goto(root + '/meals');
  await page.getByText(firstMeal).first().waitFor();
  await page.clock.fastForward(28 * 60 * 1000);
  assert.ok(await page.evaluate(() => !!sessionStorage.access));
  assert.equal(page.url(), root + '/meals');
  await page.clock.fastForward(3 * 60 * 1000);

  await page.waitForURL(root + '/');
  assert.equal(
    await page.evaluate(() => sessionStorage.getItem('access')),
    null,
  );
  await page.evaluate((entries) => {
    for (const [key, value] of entries) sessionStorage.setItem(key, value);
  }, active);
  await page.evaluate(() => sessionStorage.removeItem('access'));
  await page.goto(root + '/profile');
  await page.waitForURL(root + '/');
  assert.equal(
    await page.evaluate(() => sessionStorage.getItem('email')),
    null,
  );
  await page.clock.setFixedTime(new Date());
  await page.goto(root + '/');
  await fields.first().fill(email);
  await fields.last().fill(pass);
  await fields.last().press('Enter');
  await page.waitForURL('**/meals');
  await page.goto(root + '/profile');
  await page.getByText('Excluir minha conta').click();
  await page.getByLabel('Senha atual').fill(pass);
  await page.getByRole('button', { name: 'Excluir definitivamente' }).click();
  await page.waitForURL(root + '/');
  assert.equal(
    await page.evaluate(() => sessionStorage.getItem('access')),
    null,
  );
  assert.deepEqual(errors, []);
  console.log('Fluxo completo OK');
} finally {
  await browser.close();
  server.close();
  await front.close();
  await require('../../backend/dist/database/prismaClient').default.$disconnect();
}
