const test = require('node:test');
const assert = require('node:assert');
const { CATEGORIAS, PROMPTS } = require('../prompts.js');

const ESPERADAS = ['Petições e recursos', 'Prazos e intimações', 'Caso novo e documentos',
  'Estratégia', 'Pesquisa', 'Atendimento ao cliente', 'Gestão do escritório', 'Conteúdo e marketing'];

test('categorias', () => assert.deepStrictEqual(CATEGORIAS, ESPERADAS));

test('quantidades', () => {
  ESPERADAS.forEach((c, i) =>
    assert.strictEqual(PROMPTS.filter(p => p.categoria === c).length, i === 0 ? 6 : 3, c));
  assert.strictEqual(PROMPTS.length, 27);
  assert.strictEqual(new Set(PROMPTS.map(p => p.id)).size, 27);
});

test('campos', () => {
  for (const p of PROMPTS) {
    for (const k of ['id', 'categoria', 'titulo', 'descricao', 'texto']) assert.ok(p[k]?.trim(), `${p.id}.${k}`);
    assert.ok(p.emMaos.length >= 2 && p.emMaos.every(i => i.trim()), p.id);
  }
});

test('regras', () => {
  for (const p of PROMPTS) {
    assert.match(p.texto, /não invente/i, p.id);
    assert.match(p.texto, /falt/i, p.id);
    if (p.categoria === 'Prazos e intimações') assert.match(p.texto, /confira/i, p.id);
  }
});

const texto = id => PROMPTS.find(p => p.id === id).texto;

test('contestação: impugnação específica e reconvenção', () => {
  assert.match(texto('contestacao'), /art\. 341 do CPC/);
  assert.match(texto('contestacao'), /reconvenção/);
  assert.doesNotMatch(texto('contestacao'), /depende de prova/);
});

test('petição inicial: audiência de conciliação e tutela de urgência', () => {
  assert.match(texto('peticao-inicial'), /audiência de conciliação ou mediação/);
  assert.match(texto('peticao-inicial'), /tutela de urgência/);
});
