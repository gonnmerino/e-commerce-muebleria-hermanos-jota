import { useState, useEffect, useMemo } from 'react';
import AdminTabs from '../components/AdminTabs';
import Select from '../components/Select';
import { fetchAllOrders, updateOrderStatus } from '../services/api';
import { formatPrice } from '../utils/formatPrice';

const ESTADOS = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'pagado', label: 'Pagado' },
  { value: 'enviado', label: 'Enviado' },
  { value: 'entregado', label: 'Entregado' },
  { value: 'cancelado', label: 'Cancelado' },
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [estado, setEstado] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let ignore = false;

    fetchAllOrders()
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

  const counts = useMemo(() => {
    const result = {};
    orders.forEach((order) => {
      result[order.estado] = (result[order.estado] ?? 0) + 1;
    });
    return result;
  }, [orders]);

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return orders
      .filter((order) => !estado || order.estado === estado)
      .filter((order) => {
        if (!text) return true;
        const haystack = [
          order.usuarioId?.nombre,
          order.usuarioId?.email,
          order._id,
          ...order.items.map((item) => item.nombre),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(text);
      });
  }, [orders, estado, query]);

  const handleStatus = async (order, nuevoEstado) => {
    if (nuevoEstado === order.estado) return;
    setError(null);

    try {
      const updated = await updateOrderStatus(order._id, nuevoEstado);
      setOrders((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item)),
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="admin">
      <header className="page-head">
        <h1 className="display">Administrar pedidos</h1>
      </header>

      <AdminTabs />

      <div className="catalog-toolbar">
        <div className="chips" role="group" aria-label="Estado del pedido">
          <button
            type="button"
            className={`chip${estado ? '' : ' is-active'}`}
            onClick={() => setEstado('')}
          >
            Todos ({orders.length})
          </button>
          {ESTADOS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`chip${estado === item.value ? ' is-active' : ''}`}
              onClick={() => setEstado(item.value)}
            >
              {item.label} ({counts[item.value] ?? 0})
            </button>
          ))}
        </div>

        <div className="catalog-controls">
          <input
            className="field-input"
            type="search"
            placeholder="Cliente, email o producto"
            aria-label="Buscar pedidos"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {error && <p className="form-error admin-error">{error}</p>}

      {loading ? (
        <p className="status-message">Cargando pedidos…</p>
      ) : visible.length === 0 ? (
        <p className="status-message">No hay pedidos para mostrar.</p>
      ) : (
        <div className="order-list order-list-admin">
          {visible.map((order) => (
            <article key={order._id} className="order-card">
              <header className="order-header">
                <div className="order-meta">
                  <strong>Pedido #{order._id.slice(-6).toUpperCase()}</strong>
                  <span>
                    {new Date(order.creadoEn).toLocaleString('es-AR', {
                      dateStyle: 'long',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>
                <Select
                  className="select-sm"
                  ariaLabel={`Estado del pedido ${order._id.slice(-6)}`}
                  value={order.estado}
                  options={ESTADOS}
                  onChange={(value) => handleStatus(order, value)}
                />
              </header>

              <p className="order-customer">
                {order.usuarioId ? (
                  <>
                    <strong>{order.usuarioId.nombre}</strong>
                    <a href={`mailto:${order.usuarioId.email}`}>
                      {order.usuarioId.email}
                    </a>
                  </>
                ) : (
                  <span>Usuario eliminado</span>
                )}
              </p>

              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.productoId}>
                    <span>
                      {item.cantidad} × {item.nombre}
                      <small> ({formatPrice(item.precio)} c/u)</small>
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
