const normalizar = s => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

function filtrar(prompts, termo, categoria) {
  const palavras = normalizar(termo).split(/\s+/);
  return prompts.filter(p => {
    if (categoria !== 'Todos' && p.categoria !== categoria) return false;
    const alvo = normalizar(`${p.titulo} ${p.descricao}`);
    return palavras.every(palavra => alvo.includes(palavra));
  });
}

if (typeof module !== 'undefined') module.exports = { filtrar };
