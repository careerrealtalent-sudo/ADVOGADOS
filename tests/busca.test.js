const test = require('node:test');
const assert = require('node:assert');
const { PROMPTS } = require('../prompts.js');
const { filtrar } = require('../busca.js');

test('busca sem acento e em maiúsculas', () =>
  assert.ok(filtrar(PROMPTS, 'PETICAO', 'Todos').some(p => p.titulo === 'Petição inicial')));
test('termo em branco não filtra', () => assert.strictEqual(filtrar(PROMPTS, '  ', 'Todos').length, 27));
test('busca e categoria juntas', () => assert.deepStrictEqual(filtrar(PROMPTS, 'contestação', 'Pesquisa'), []));
test('só categoria', () => assert.strictEqual(filtrar(PROMPTS, '', 'Pesquisa').length, 3));
