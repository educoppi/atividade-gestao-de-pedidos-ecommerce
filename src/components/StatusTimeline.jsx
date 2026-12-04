import { FLUXO, STATUS } from '../utils/status.js';
import { formatarDataHora } from '../utils/format.js';

/** Linha do tempo: etapas já registradas e, se o pedido segue ativo, as próximas. */
export function StatusTimeline({ pedido }) {
  const feitas = pedido.historico ?? [{ status: pedido.status }];
  const futuras =
    pedido.status === 'cancelado'
      ? []
      : FLUXO.slice(FLUXO.indexOf(pedido.status) + 1).map((status) => ({ status, futura: true }));

  return (
    <ol className="space-y-4" aria-label="Linha do tempo do status">
      {[...feitas, ...futuras].map((etapa) => {
        const atual = !etapa.futura && etapa.status === pedido.status;
        const cor = etapa.futura
          ? 'border-slate-400 bg-white'
          : etapa.status === 'cancelado'
            ? 'border-red-700 bg-red-700'
            : 'border-indigo-700 bg-indigo-700';
        return (
          <li key={etapa.status} aria-current={atual ? 'step' : undefined} className="flex gap-3">
            <span
              aria-hidden="true"
              className={`mt-1 size-4 shrink-0 rounded-full border-2 ${cor}`}
            />
            <div>
              <p className={atual ? 'font-bold' : 'font-medium'}>
                {STATUS[etapa.status]?.rotulo ?? etapa.status}
                {atual && <span className="sr-only"> (status atual)</span>}
              </p>
              <p className="text-sm text-slate-600">
                {etapa.futura ? 'Aguardando' : formatarDataHora(etapa.data)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
