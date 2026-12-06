import { useState } from 'react';

/** Formulário controlado com máscara e validação. */
export function useForm(valoresIniciais, validar, mascaras = {}) {
  const [valores, setValores] = useState(valoresIniciais);
  const [erros, setErros] = useState({});

  const campo = (nome) => ({
    name: nome,
    value: valores[nome] ?? '',
    error: erros[nome],
    onChange: (evento) => {
      const bruto = evento.target.value;
      const valor = mascaras[nome] ? mascaras[nome](bruto) : bruto;
      setValores((atual) => ({ ...atual, [nome]: valor }));
      setErros((atual) => ({ ...atual, [nome]: undefined }));
    },
  });

  const aoEnviar = (salvar) => (evento) => {
    evento.preventDefault();
    const novosErros = validar(valores);
    setErros(novosErros);

    const [primeiroInvalido] = Object.keys(novosErros);
    if (primeiroInvalido) {
      // leva o foco ao primeiro campo com problema
      evento.currentTarget.elements.namedItem(primeiroInvalido)?.focus();
      return;
    }
    salvar(valores);
  };

  return { valores, campo, aoEnviar };
}
