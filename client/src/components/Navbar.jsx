import { useContext } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

export default function Navbar() {
  const { currentUser, isAdmin, logout } = useContext(AuthContext);
  const { itemCount } = useContext(CartContext);

  return (
    <header className="navbar">
      <Link className="navbar-brand" to="/">
        Mueblería Hermanos Jota
      </Link>

      <nav className="navbar-links">
        <NavLink to="/productos">Catálogo</NavLink>
        <NavLink to="/contacto">Contacto</NavLink>
        {isAdmin && <NavLink to="/admin">Admin</NavLink>}
        <NavLink to="/carrito">
          Carrito{' '}
          {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
        </NavLink>
        {currentUser ? (
          <>
            <span className="navbar-user">{currentUser.nombre}</span>
            <button className="btn-secondary" onClick={logout}>
              Cerrar sesión
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Iniciar sesión</NavLink>
            <NavLink to="/registro">Registrarse</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
