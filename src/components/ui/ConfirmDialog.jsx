import { useEffect, useId, useRef } from 'react';
import { Button } from './Button.jsx';

/** Modal de confirmação com <dialog>: prende o foco e fecha com Esc. */
export function ConfirmDialog({
  aberto,
  titulo,
  textoConfirmar = 'Confirmar',
  onConfirmar,
  onCancelar,
  children,
}) {
  const ref = useRef(null);
  const idTitulo = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (aberto && !dialogo.open) dialogo.showModal();
    if (!aberto && dialogo.open) dialogo.close();
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={idTitulo}
      onCancel={(evento) => {
        evento.preventDefault();
        onCancelar();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl p-6 shadow-xl backdrop:bg-slate-900/60"
    >
      <h2 id={idTitulo} className="text-lg font-bold">
        {titulo}
      </h2>
      <div className="mt-2 text-sm text-slate-700">{children}</div>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button variante="secundario" onClick={onCancelar}>
          Voltar
        </Button>
        <Button variante="perigo" onClick={onConfirmar}>
          {textoConfirmar}
        </Button>
      </div>
    </dialog>
  );
}
