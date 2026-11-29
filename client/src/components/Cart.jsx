import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { createOrder } from '../services/api';
import { formatPrice } from '../utils/formatPrice';
import { isCutout } from '../utils/images';
import ProductImage from './ProductImage';

export default function Cart() {
  const { currentUser } = useContext(AuthContext);
  const { items, itemCount, updateQuantity, removeItem, clearCart } =
    useContext(CartContext);
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (items.length === 0) {
    return (
      <section className="empty-state">
        <h1 className="display">Tu carrito está vacío</h1>
        <Link className="btn-dark" to="/productos">
          Ver catálogo
        </Link>
      </section>
    );
  }

  const total = items.reduce(
    (sum, item) => sum + item.precio * item.quantity,
    0,
  );

  const handleCheckout = async () => {
    if (!currentUser) {
      navigate('/login', { state: { from: { pathname: '/carrito' } } });
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await createOrder(
        items.map((item) => ({
          productoId: item._id,
          cantidad: item.quantity,
        })),
      );
      clearCart();
      navigate('/mis-pedidos', { state: { pedidoCreado: true } });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <section className="cart">
      <header className="page-head">
        <h1 className="display">Tu carrito</h1>
      </header>

      <div className="cart-layout">
        <div className="cart-list">
          {items.map((item) => (
            <article key={item._id} className="cart-item">
              <Link
                className={`cart-item-media${isCutout(item.imagenUrl) ? ' is-cutout' : ''}`}
                to={`/productos/${item._id}`}
              >
                <ProductImage
                  src={item.imagenUrl}
                  alt={item.nombre}
                  loading="lazy"
                />
              </Link>

              <div className="cart-item-info">
                <span className="product-category">
                  {item.categoriaId?.nombre}
                </span>
                <h3>{item.nombre}</h3>
                <span className="cart-item-unit">
                  {formatPrice(item.precio)} c/u
                </span>
              </div>

              <div className="qty">
                <button
                  type="button"
                  aria-label={`Quitar una unidad de ${item.nombre}`}
                  onClick={() => updateQuantity(item._id, item.quantity - 1)}
                >
                  −
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  aria-label={`Agregar una unidad de ${item.nombre}`}
                  onClick={() => updateQuantity(item._id, item.quantity + 1)}
                >
                  +
                </button>
              </div>

              <span className="cart-item-subtotal">
                {formatPrice(item.precio * item.quantity)}
              </span>

              <button
                className="icon-button"
                type="button"
                aria-label={`Eliminar ${item.nombre}`}
                onClick={() => removeItem(item._id)}
              >
                ✕
              </button>
            </article>
          ))}
        </div>

        <aside className="cart-summary">
          <h2>Resumen</h2>
          <div className="summary-row">
            <span>Productos</span>
            <span>{itemCount}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          {error && <p className="form-error">{error}</p>}

          {!currentUser && (
            <p className="summary-note">
              Necesitás iniciar sesión para finalizar la compra.
            </p>
          )}

          <button
            className="btn-dark btn-block"
            type="button"
            onClick={handleCheckout}
            disabled={submitting}
          >
            {submitting ? 'Procesando…' : 'Finalizar compra'}
          </button>
          <Link className="btn-outline btn-block" to="/productos">
            Seguir comprando
          </Link>
        </aside>
      </div>
    </section>
  );
}
