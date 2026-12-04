export const IMAGENS_DISPONIVEIS = [
  'generico',
  'teclado',
  'mouse',
  'monitor',
  'headset',
  'caixa-de-som',
  'webcam',
  'cadeira',
  'luminaria',
].map((nome) => `produtos/${nome}.svg`);

export function urlImagem(caminho) {
  if (!caminho) return `${import.meta.env.BASE_URL}produtos/generico.svg`;
  if (/^(https?:|data:|\/)/.test(caminho)) return caminho;
  return `${import.meta.env.BASE_URL}${caminho}`;
}
