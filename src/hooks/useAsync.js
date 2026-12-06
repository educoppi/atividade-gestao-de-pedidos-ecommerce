import { useCallback, useEffect, useState } from 'react';

const INICIAL = { origem: null, erro: null, dados: null };

/**
 * Executa uma função assíncrona e expõe carregamento, erro e dados.
 * Passe uma função estável (declarada fora do componente ou com useCallback).
 * Ao recarregar, os dados atuais continuam na tela, sem piscar nem perder o foco.
 */
export function useAsync(funcao) {
  const [estado, setEstado] = useState(INICIAL);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;
    funcao().then(
      (dados) => ativo && setEstado({ origem: funcao, erro: null, dados }),
      (erro) => ativo && setEstado({ origem: funcao, erro, dados: null }),
    );
    return () => {
      ativo = false;
    };
  }, [funcao, versao]);

  const recarregar = useCallback(() => {
    setEstado((atual) => (atual.erro ? INICIAL : atual));
    setVersao((v) => v + 1);
  }, []);

  const atual = estado.origem === funcao;

  return {
    carregando: !atual,
    erro: atual ? estado.erro : null,
    dados: atual ? estado.dados : null,
    recarregar,
  };
}
