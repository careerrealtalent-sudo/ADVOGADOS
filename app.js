const campoBusca = document.getElementById('busca');
const filtros = document.getElementById('filtros');
const lista = document.getElementById('lista');
let categoria = 'Todos';

// Cria um elemento; o conteúdo entra sempre como texto, nunca como HTML.
function el(tag, atributos = {}, ...filhos) {
  const no = document.createElement(tag);
  for (const [nome, valor] of Object.entries(atributos)) no.setAttribute(nome, valor);
  no.append(...filhos);
  return no;
}

async function copiar(texto, botao, detalhe, bloco) {
  try {
    await navigator.clipboard.writeText(texto);
    botao.textContent = 'Copiado';
    setTimeout(() => { botao.textContent = 'Copiar prompt'; }, 2000);
  } catch {
    detalhe.open = true;
    getSelection().selectAllChildren(bloco);
    botao.textContent = 'Copie o texto selecionado';
  }
}

function item(p) {
  const bloco = el('pre', {}, p.texto);
  const detalhe = el('details', { class: 'texto' }, el('summary', {}, 'Ver o texto do prompt'), bloco);
  const botao = el('button', { type: 'button', class: 'copiar', 'aria-live': 'polite' }, 'Copiar prompt');
  botao.addEventListener('click', () => copiar(p.texto, botao, detalhe, bloco));
  return el('details', { class: 'prompt' },
    el('summary', {}, el('span', { class: 'titulo' }, p.titulo), el('span', { class: 'descricao' }, p.descricao)),
    el('div', { class: 'corpo' },
      el('div', {}, el('h4', {}, 'Tenha em mãos'), el('ul', {}, ...p.emMaos.map(i => el('li', {}, i)))),
      el('div', { class: 'acao' }, botao, el('p', {}, 'Antes de colar, retire dados que identifiquem o cliente.')),
      detalhe));
}

function desenhar() {
  const achados = filtrar(PROMPTS, campoBusca.value, categoria);
  const secoes = CATEGORIAS.flatMap(c => {
    const daqui = achados.filter(p => p.categoria === c);
    if (!daqui.length) return [];
    const total = `${daqui.length} ${daqui.length === 1 ? 'prompt' : 'prompts'}`;
    return el('section', {}, el('div', { class: 'cabecalho' }, el('h3', {}, c), el('span', {}, total)), ...daqui.map(item));
  });
  lista.replaceChildren(...(secoes.length ? secoes : [el('p', { class: 'vazio', role: 'status' }, 'Nenhum prompt encontrado')]));
}

for (const nome of ['Todos', ...CATEGORIAS]) {
  const botao = el('button', { type: 'button', 'aria-pressed': String(nome === categoria) }, nome);
  botao.addEventListener('click', () => {
    categoria = nome;
    for (const b of filtros.children) b.setAttribute('aria-pressed', String(b === botao));
    desenhar();
  });
  filtros.append(botao);
}
campoBusca.addEventListener('input', desenhar);
desenhar();
