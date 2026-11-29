import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Profile() {
  const { currentUser } = useContext(AuthContext);

  return (
    <section className="profile">
      <header className="page-head">
        <h1 className="display">Mi perfil</h1>
      </header>

      <div className="card">
        <dl className="spec-list">
          <div className="spec-row">
            <dt>Nombre</dt>
            <dd>{currentUser.nombre}</dd>
          </div>
          <div className="spec-row">
            <dt>Email</dt>
            <dd>{currentUser.email}</dd>
          </div>
          <div className="spec-row">
            <dt>Rol</dt>
            <dd className="capitalize">{currentUser.rol}</dd>
          </div>
        </dl>
        <div className="card-actions">
          <Link className="btn-dark" to="/mis-pedidos">
            Ver mis pedidos
          </Link>
          <Link className="btn-outline" to="/productos">
            Ir al catálogo
          </Link>
        </div>
      </div>
    </section>
  );
}
