import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { fetchMyOrders } from '../services/api';
import { formatPrice } from '../utils/formatPrice';

export default function Orders() {
  const { state } = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    fetchMyOrders()
      .then((data) => {
        if (!ignore) setOrders(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  if (loading) return <p className="status-message">Cargando pedidos…</p>;
  if (error)
    return <p className="status-message error">Error al cargar: {error}</p>;

  return (
    <section className="orders">
      <header className="page-head">
        <h1 className="display">Mis pedidos</h1>
      </header>

      {state?.pedidoCreado && (
        <p className="notice">¡Tu pedido se registró con éxito!</p>
      )}

      {orders.length === 0 ? (
        <div className="empty-state">
          <p>Todavía no hiciste ningún pedido.</p>
          <Link className="btn-dark" to="/productos">
            Ver catálogo
          </Link>
        </div>
      ) : (
        <div className="order-list">
          {orders.map((order) => (
            <article key={order._id} className="order-card">
              <header className="order-header">
                <span>
                  {new Date(order.creadoEn).toLocaleDateString('es-AR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
                <span className={`order-status status-${order.estado}`}>
                  {order.estado}
                </span>
              </header>
              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.productoId}>
                    <span>
                      {item.cantidad} × {item.nombre}
                    </span>
                    <span>{formatPrice(item.precio * item.cantidad)}</span>
                  </li>
                ))}
              </ul>
              <div className="order-total">
                <span>Total</span>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
