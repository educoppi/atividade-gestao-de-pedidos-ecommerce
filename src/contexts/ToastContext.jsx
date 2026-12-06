import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);
const DURACAO_MS = 5000;

const ESTILOS = {
  sucesso: 'border-green-700 bg-green-50 text-green-900',
  erro: 'border-red-700 bg-red-50 text-red-900',
};

export function ToastProvider({ children }) {
  const [avisos, setAvisos] = useState([]);
  const contador = useRef(0);

  const fechar = useCallback((id) => setAvisos((lista) => lista.filter((a) => a.id !== id)), []);

  const mostrar = useCallback(
    (mensagem, tipo) => {
      contador.current += 1;
      const id = contador.current;
      setAvisos((lista) => [...lista, { id, mensagem, tipo }]);
      setTimeout(() => fechar(id), DURACAO_MS);
    },
    [fechar],
  );

  const valor = useMemo(
    () => ({
      sucesso: (mensagem) => mostrar(mensagem, 'sucesso'),
      erro: (mensagem) => mostrar(mensagem, 'erro'),
    }),
    [mostrar],
  );

  return (
    <ToastContext.Provider value={valor}>
      {children}
      {/* A região fica sempre no DOM para os leitores de tela anunciarem as mensagens */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-96"
      >
        {avisos.map((aviso) => (
          <div
            key={aviso.id}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-lg border-l-4 p-3 text-sm shadow-lg ${ESTILOS[aviso.tipo]}`}
          >
            <p>{aviso.mensagem}</p>
            <button
              type="button"
              onClick={() => fechar(aviso.id)}
              className="rounded px-1 font-bold"
              aria-label="Fechar aviso"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const contexto = useContext(ToastContext);
  if (!contexto) throw new Error('useToast precisa estar dentro de <ToastProvider>.');
  return contexto;
}
