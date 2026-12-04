import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext.jsx';

const LINKS = [
  { to: '/', texto: 'Catálogo', end: true },
  { to: '/carrinho', texto: 'Carrinho' },
  { to: '/pedidos', texto: 'Pedidos' },
  { to: '/clientes', texto: 'Clientes' },
  { to: '/admin/produtos', texto: 'Admin: produtos' },
];

export function Layout() {
  const [menuAberto, setMenuAberto] = useState(false);
  const { quantidade } = useCart();
  const { pathname } = useLocation();
  const principal = useRef(null);
  const caminhoAnterior = useRef(pathname);

  // Ao trocar de tela, fecha o menu e leva o foco ao conteúdo
  useEffect(() => {
    if (caminhoAnterior.current === pathname) return;
    caminhoAnterior.current = pathname;
    setMenuAberto(false);
    principal.current?.focus();
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2"
      >
        Pular para o conteúdo
      </a>

      <header className="bg-indigo-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link to="/" className="text-lg font-bold focus-visible:outline-white">
            Gestão de Pedidos
          </Link>
          <button
            type="button"
            className="min-h-10 rounded-md border border-indigo-300 px-3 py-1 text-sm focus-visible:outline-white lg:hidden"
            aria-expanded={menuAberto}
            aria-controls="menu-principal"
            onClick={() => setMenuAberto((aberto) => !aberto)}
          >
            Menu{quantidade > 0 && ` (${quantidade})`}
          </button>
          <nav
            id="menu-principal"
            aria-label="Principal"
            className={`${menuAberto ? 'block' : 'hidden'} w-full lg:block lg:w-auto`}
          >
            <ul className="flex flex-col gap-1 lg:flex-row">
              {LINKS.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    onClick={() => setMenuAberto(false)}
                    className={({ isActive }) =>
                      `block rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-white ${
                        isActive ? 'bg-white text-indigo-900' : 'hover:bg-indigo-800'
                      }`
                    }
                  >
                    {link.texto}
                    {link.to === '/carrinho' && quantidade > 0 && (
                      <span className="ml-2 rounded-full bg-amber-300 px-2 text-xs font-bold text-slate-900">
                        {quantidade}
                        <span className="sr-only"> itens</span>
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main
        id="conteudo"
        ref={principal}
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 focus:outline-none"
      >
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-600">
        Projeto acadêmico — dados e pagamentos simulados.
      </footer>
    </div>
  );
}
