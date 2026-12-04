import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout.jsx';
import { CartProvider } from './contexts/CartContext.jsx';
import { ToastProvider } from './contexts/ToastContext.jsx';
import { ProdutosAdminPage } from './pages/admin/ProdutosAdminPage.jsx';
import { ProdutoFormPage } from './pages/admin/ProdutoFormPage.jsx';
import { CarrinhoPage } from './pages/CarrinhoPage.jsx';
import { CatalogoPage } from './pages/CatalogoPage.jsx';
import { CheckoutPage } from './pages/CheckoutPage.jsx';
import { ClienteFormPage } from './pages/clientes/ClienteFormPage.jsx';
import { ClientesPage } from './pages/clientes/ClientesPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { PedidoDetalhePage } from './pages/PedidoDetalhePage.jsx';
import { PedidosPage } from './pages/PedidosPage.jsx';
import { ProdutoDetalhePage } from './pages/ProdutoDetalhePage.jsx';

export function App() {
  return (
    <ToastProvider>
      <CartProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<CatalogoPage />} />
            <Route path="/produtos/:id" element={<ProdutoDetalhePage />} />
            <Route path="/carrinho" element={<CarrinhoPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/pedidos" element={<PedidosPage />} />
            <Route path="/pedidos/:id" element={<PedidoDetalhePage />} />
            <Route path="/clientes" element={<ClientesPage />} />
            <Route path="/clientes/novo" element={<ClienteFormPage />} />
            <Route path="/clientes/:id/editar" element={<ClienteFormPage />} />
            <Route path="/admin/produtos" element={<ProdutosAdminPage />} />
            <Route path="/admin/produtos/novo" element={<ProdutoFormPage />} />
            <Route path="/admin/produtos/:id/editar" element={<ProdutoFormPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </CartProvider>
    </ToastProvider>
  );
}
