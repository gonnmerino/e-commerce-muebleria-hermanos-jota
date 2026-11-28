import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatPrice } from '../utils/formatPrice';

export default function Cart() {
  const { items, updateQuantity, removeItem } = useContext(CartContext);

  if (items.length === 0) {
    return (
      <section className="cart-empty">
        <p>Tu carrito está vacío.</p>
        <Link className="btn-primary" to="/productos">
          Ver catálogo
        </Link>
      </section>
    );
  }

  const total = items.reduce(
    (sum, item) => sum + item.precio * item.quantity,
    0,
  );

  return (
    <section className="cart">
      <h2>Tu carrito</h2>

      {items.map((item) => (
        <div key={item._id} className="cart-item">
          <div className="cart-item-info">
            <h4>{item.nombre}</h4>
            <span className="product-category">{item.categoriaId?.nombre}</span>
          </div>

          <div className="cart-item-controls">
            <button
              onClick={() => updateQuantity(item._id, item.quantity - 1)}
            >
              −
            </button>
            <span>{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item._id, item.quantity + 1)}
            >
              +
            </button>
          </div>

          <span className="cart-item-subtotal">
            {formatPrice(item.precio * item.quantity)}
          </span>
          <button className="btn-remove" onClick={() => removeItem(item._id)}>
            ✕
          </button>
        </div>
      ))}

      <div className="cart-total">
        <span>Total</span>
        <strong>{formatPrice(total)}</strong>
      </div>
    </section>
  );
}
