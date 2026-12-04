export function StockBadge({ estoque }) {
  if (estoque <= 0) return <p className="text-sm font-semibold text-red-700">Esgotado</p>;
  if (estoque <= 5)
    return (
      <p className="text-sm font-semibold text-amber-800">Últimas unidades: {estoque} em estoque</p>
    );
  return <p className="text-sm font-semibold text-green-800">Em estoque: {estoque}</p>;
}
