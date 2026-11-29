import { NavLink } from 'react-router-dom';

export default function AdminTabs() {
  return (
    <nav className="chips admin-tabs" aria-label="Administración">
      <NavLink className="chip" to="/admin" end>
        Productos
      </NavLink>
      <NavLink className="chip" to="/admin/categorias">
        Categorías
      </NavLink>
      <NavLink className="chip" to="/admin/pedidos">
        Pedidos
      </NavLink>
    </nav>
  );
}
