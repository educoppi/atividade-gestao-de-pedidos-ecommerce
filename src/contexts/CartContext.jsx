import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { cartReducer, quantidadeDeItens, totalCarrinho } from '../utils/cart.js';

const CHAVE = 'gp:carrinho:v1';
const CartContext = createContext(null);

function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    return Array.isArray(salvo) ? salvo : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [itens, dispatch] = useReducer(cartReducer, undefined, carregar);

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(itens));
    } catch {
      // sem armazenamento: o carrinho dura enquanto a aba estiver aberta
    }
  }, [itens]);

  const valor = useMemo(
    () => ({
      itens,
      total: totalCarrinho(itens),
      quantidade: quantidadeDeItens(itens),
      adicionar: (produto, quantidade) => dispatch({ type: 'adicionar', produto, quantidade }),
      alterarQuantidade: (produtoId, quantidade) =>
        dispatch({ type: 'alterarQuantidade', produtoId, quantidade }),
      remover: (produtoId) => dispatch({ type: 'remover', produtoId }),
      limpar: () => dispatch({ type: 'limpar' }),
    }),
    [itens],
  );

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}

export function useCart() {
  const contexto = useContext(CartContext);
  if (!contexto) throw new Error('useCart precisa estar dentro de <CartProvider>.');
  return contexto;
}
