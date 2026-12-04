import { STATUS } from '../utils/status.js';

const CORES = {
  amber: 'bg-amber-100 text-amber-900',
  blue: 'bg-blue-100 text-blue-900',
  indigo: 'bg-indigo-100 text-indigo-900',
  green: 'bg-green-100 text-green-900',
  red: 'bg-red-100 text-red-900',
  slate: 'bg-slate-100 text-slate-900',
};

export function StatusBadge({ status }) {
  const { rotulo, cor } = STATUS[status] ?? { rotulo: status, cor: 'slate' };
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${CORES[cor]}`}>
      {rotulo}
    </span>
  );
}
