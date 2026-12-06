/** Ignora acentos e maiúsculas: "audio" encontra "Áudio". */
export const normalizar = (texto = '') =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

export function filtrarProdutos(produtos, { busca, categoria, precoMin, precoMax }) {
  const termo = normalizar(busca);
  return produtos.filter(
    (p) =>
      normalizar(p.nome).includes(termo) &&
      (!categoria || p.categoria === categoria) &&
      (!precoMin || p.preco >= Number(precoMin)) &&
      (!precoMax || p.preco <= Number(precoMax)),
  );
}
