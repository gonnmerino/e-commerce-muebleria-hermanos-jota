import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatPrice } from '../utils/formatPrice';
import { isCutout } from '../utils/images';
import ProductImage from './ProductImage';

export default function ProductCard({ product }) {
  const { addItem } = useContext(CartContext);
  const [added, setAdded] = useState(false);
  const outOfStock = product.stock === 0;

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1400);
    return () => clearTimeout(timer);
  }, [added]);

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
  };

  return (
    <article className="product-card">
      <Link
        className={`product-card-media${isCutout(product.imagenUrl) ? ' is-cutout' : ''}`}
        to={`/productos/${product._id}`}
      >
        <ProductImage
          src={product.imagenUrl}
          alt={product.nombre}
          loading="lazy"
        />
        {outOfStock && <span className="product-card-badge">Sin stock</span>}
      </Link>

      <div className="product-card-body">
        <div className="product-card-info">
          <span className="product-category">{product.categoriaId?.nombre}</span>
          <h3>
            <Link to={`/productos/${product._id}`}>{product.nombre}</Link>
          </h3>
          <p className="product-price">{formatPrice(product.precio)}</p>
        </div>

        <button
          className={`product-card-add${added ? ' is-added' : ''}`}
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          aria-label={`Agregar ${product.nombre} al carrito`}
        >
          {added ? '✓' : '+'}
        </button>
      </div>
    </article>
  );
}
