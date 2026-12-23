const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { PROMPTS } = require('../prompts.js');

const URL_PAGINA = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

async function abrir(t, opcoes = {}, init) {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage(opcoes);
  page.setDefaultTimeout(5000);
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  if (init) await page.addInitScript(init);
  await page.goto(URL_PAGINA);
  return { page, erros };
}

test('lista, filtra e busca', async t => {
  const { page, erros } = await abrir(t);
  assert.strictEqual(await page.locator('#lista details.prompt').count(), 27);
  assert.strictEqual(await page.locator('#filtros button').count(), 9);
  await page.click('#filtros button:text("Pesquisa")');
  assert.strictEqual(await page.locator('#lista details.prompt').count(), 3);
  assert.strictEqual(await page.getAttribute('#filtros button:text("Pesquisa")', 'aria-pressed'), 'true');
  await page.fill('#busca', 'zzzz');
  assert.ok(await page.getByText('Nenhum prompt encontrado').isVisible());
  assert.deepStrictEqual(erros, []);
});

test('copia o texto exato', async t => {
  const { page } = await abrir(t, {}, () => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async s => { window.copiado = s; } } });
  });
  await page.click('#lista summary >> nth=0');
  await page.click('button:text("Copiar prompt") >> nth=0');
  assert.strictEqual(await page.evaluate(() => window.copiado), PROMPTS[0].texto);
  assert.ok(await page.getByRole('button', { name: 'Copiado' }).isVisible());
});

test('cópia recusada mostra o texto selecionado', async t => {
  const { page } = await abrir(t, {}, () => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('não'); } } });
  });
  await page.click('#lista summary >> nth=0');
  await page.click('button:text("Copiar prompt") >> nth=0');
  await page.locator('#lista pre >> nth=0').waitFor();
  assert.strictEqual(await page.evaluate(() => getSelection().toString()), PROMPTS[0].texto);
  assert.strictEqual(await page.getByRole('button', { name: 'Copiado' }).count(), 0);
});

test('cabe em 360 px', async t => {
  const { page } = await abrir(t, { viewport: { width: 360, height: 740 } });
  await page.click('#lista summary >> nth=0');
  await page.click('#lista .texto summary >> nth=0');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 360);
});

test('cuidados tratam de sigilo e consentimento', async t => {
  const { page } = await abrir(t);
  const texto = await page.textContent('#cuidados');
  assert.match(texto, /sigilo profissional/i);
  assert.match(texto, /consentimento/i);
  assert.match(texto, /treinamento/i);
});

test('aviso de dados junto do botão de copiar', async t => {
  const { page } = await abrir(t);
  await page.click('#lista summary >> nth=0');
  assert.ok(await page.locator('#lista .prompt >> nth=0').getByText('Antes de colar').isVisible());
  assert.match(await page.textContent('#como-usar'), /identifique o cliente/);
});
