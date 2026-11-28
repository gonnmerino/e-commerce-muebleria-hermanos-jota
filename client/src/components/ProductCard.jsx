import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatPrice } from '../utils/formatPrice';

export default function ProductCard({ product }) {
  const { addItem } = useContext(CartContext);

  return (
    <article className="product-card">
      <div className="product-card-img">
        <img src={product.imagenUrl} alt={product.nombre} />
      </div>

      <div className="product-card-body">
        <span className="product-category">{product.categoriaId?.nombre}</span>
        <h3>{product.nombre}</h3>
        <p className="product-price">{formatPrice(product.precio)}</p>

        <div className="product-card-actions">
          <Link className="btn-secondary" to={`/productos/${product._id}`}>
            Ver detalle
          </Link>
          <button className="btn-primary" onClick={() => addItem(product)}>
            Agregar
          </button>
        </div>
      </div>
    </article>
  );
}
