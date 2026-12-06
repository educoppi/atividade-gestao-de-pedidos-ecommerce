import { describe, expect, it } from 'vitest';
import { mascaraCEP, mascaraCPF, mascaraTelefone } from './masks.js';
import { cpfValido, emailValido, validarCliente, validarProduto } from './validators.js';

describe('validações', () => {
  it('confere os dígitos verificadores do CPF', () => {
    expect(cpfValido('529.982.247-25')).toBe(true);
    expect(cpfValido('529.982.247-26')).toBe(false);
    expect(cpfValido('111.111.111-11')).toBe(false);
    expect(cpfValido('123')).toBe(false);
  });

  it('valida o formato do e-mail', () => {
    expect(emailValido('ana@example.com')).toBe(true);
    expect(emailValido('ana@example')).toBe(false);
  });

  it('aponta os campos obrigatórios do cliente', () => {
    const erros = validarCliente({});
    expect(Object.keys(erros)).toContain('cpf');
    expect(Object.keys(erros)).toContain('cep');
    expect(Object.keys(erros)).toContain('telefone');
  });

  it('rejeita preço zero e estoque negativo', () => {
    const erros = validarProduto({
      nome: 'X',
      categoria: 'Y',
      descricao: 'Z',
      preco: '0',
      estoque: '-1',
    });
    expect(Object.keys(erros)).toEqual(['preco', 'estoque']);
  });

  it('aplica as máscaras', () => {
    expect(mascaraCPF('52998224725')).toBe('529.982.247-25');
    expect(mascaraCEP('13560000')).toBe('13560-000');
    expect(mascaraTelefone('16999990001')).toBe('(16) 99999-0001');
    expect(mascaraTelefone('1133330002')).toBe('(11) 3333-0002');
  });
});
