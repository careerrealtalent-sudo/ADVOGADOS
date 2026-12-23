const normalizar = s => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

function filtrar(prompts, termo, categoria) {
  const t = normalizar(termo);
  return prompts.filter(p =>
    (categoria === 'Todos' || p.categoria === categoria) &&
    normalizar(`${p.titulo} ${p.descricao}`).includes(t));
}

if (typeof module !== 'undefined') module.exports = { filtrar };
