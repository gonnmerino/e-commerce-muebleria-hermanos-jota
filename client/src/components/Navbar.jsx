import { useState, useEffect, useContext } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import Logo from './Logo';

function BagIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

export default function Navbar() {
  const { currentUser, isAdmin, logout } = useContext(AuthContext);
  const { itemCount, clearCart } = useContext(CartContext);
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(() => window.scrollY > 40);
  const [openPath, setOpenPath] = useState(null);

  const open = openPath === pathname;
  const isHome = pathname === '/';
  const solid = !isHome || scrolled || open;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    clearCart();
    setOpenPath(null);
  };

  const closeMenu = () => setOpenPath(null);

  return (
    <header className={`navbar${solid ? ' is-solid' : ''}${open ? ' is-open' : ''}`}>
      <div className="navbar-inner">
        <Link className="navbar-brand" to="/" onClick={closeMenu}>
          <Logo size={38} />
          <span>Hermanos Jota</span>
        </Link>

        <button
          className="navbar-toggle"
          type="button"
          aria-expanded={open}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpenPath(open ? null : pathname)}
        >
          <span />
          <span />
        </button>

        <div className="navbar-menu">
          <nav className="navbar-group navbar-group-left" aria-label="Principal">
            <NavLink to="/productos" onClick={closeMenu}>
              Catálogo
            </NavLink>
            <NavLink to="/contacto" onClick={closeMenu}>
              Contacto
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" onClick={closeMenu}>
                Admin
              </NavLink>
            )}
          </nav>

          <nav className="navbar-group navbar-group-right" aria-label="Cuenta">
            {currentUser ? (
              <>
                <NavLink to="/mis-pedidos" onClick={closeMenu}>
                  Mis pedidos
                </NavLink>
                <NavLink className="navbar-user" to="/perfil" onClick={closeMenu}>
                  {currentUser.nombre}
                </NavLink>
                <button
                  className="navbar-link-button"
                  type="button"
                  onClick={handleLogout}
                >
                  Salir
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={closeMenu}>
                  Ingresar
                </NavLink>
                <NavLink to="/registro" onClick={closeMenu}>
                  Crear cuenta
                </NavLink>
              </>
            )}
            <NavLink className="navbar-cart" to="/carrito" onClick={closeMenu}>
              <BagIcon />
              <span>Carrito</span>
              {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
            </NavLink>
          </nav>
        </div>
      </div>
    </header>
  );
}
