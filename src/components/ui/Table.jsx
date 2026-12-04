/** Tabela genérica; em telas pequenas rola na horizontal, inclusive pelo teclado. */
export function Table({ legenda, colunas, linhas, chaveDaLinha = (linha) => linha.id }) {
  return (
    <div
      role="region"
      aria-label={legenda}
      tabIndex={0}
      className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <table className="min-w-full text-left text-sm">
        <caption className="sr-only">{legenda}</caption>
        <thead className="bg-slate-100 text-slate-800">
          <tr>
            {colunas.map((coluna) => (
              <th key={coluna.titulo} scope="col" className="px-4 py-3 font-semibold">
                {coluna.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {linhas.map((linha) => (
            <tr key={chaveDaLinha(linha)}>
              {colunas.map((coluna) => (
                <td key={coluna.titulo} className="px-4 py-3 align-middle">
                  {coluna.render(linha)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
