import { useState, useEffect, useContext } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { fetchProductById } from '../services/api';
import { formatPrice } from '../utils/formatPrice';
import { isCutout } from '../utils/images';
import ProductImage from './ProductImage';

const SPEC_LABELS = {
  material: 'Material',
  dimensiones: 'Dimensiones',
  acabado: 'Acabado',
  peso: 'Peso',
};

export default function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useContext(CartContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let ignore = false;

    fetchProductById(id)
      .then((data) => {
        if (!ignore) setProduct(data);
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
  }, [id]);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(timer);
  }, [added]);

  if (loading) return <p className="status-message">Cargando producto…</p>;
  if (error) return <p className="status-message error">{error}</p>;

  const specs = Object.entries(SPEC_LABELS).filter(
    ([key]) => product.especificaciones?.[key],
  );
  const outOfStock = product.stock === 0;

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
  };

  return (
    <section className="product-detail">
      <nav className="breadcrumb" aria-label="Ruta">
        <Link to="/productos">Catálogo</Link>
        <span aria-hidden="true">/</span>
        <span>{product.nombre}</span>
      </nav>

      <div className="product-detail-content">
        <div
          className={`product-detail-img${isCutout(product.imagenUrl) ? ' is-cutout' : ''}`}
        >
          <ProductImage src={product.imagenUrl} alt={product.nombre} />
        </div>

        <div className="product-detail-info">
          <span className="product-category">{product.categoriaId?.nombre}</span>
          <h1 className="display">{product.nombre}</h1>
          <p className="product-price product-price-lg">
            {formatPrice(product.precio)}
          </p>
          {product.descripcion && (
            <p className="product-description">{product.descripcion}</p>
          )}

          {specs.length > 0 && (
            <dl className="spec-list">
              {specs.map(([key, label]) => (
                <div key={key} className="spec-row">
                  <dt>{label}</dt>
                  <dd>{product.especificaciones[key]}</dd>
                </div>
              ))}
            </dl>
          )}

          <p className={`stock-note${outOfStock ? ' is-out' : ''}`}>
            {outOfStock
              ? 'Sin stock por el momento'
              : `${product.stock} unidades disponibles`}
          </p>

          <div className="product-detail-actions">
            <button
              className="btn-dark"
              type="button"
              onClick={handleAdd}
              disabled={outOfStock}
            >
              {added ? 'Agregado ✓' : 'Agregar al carrito'}
            </button>
            <Link className="btn-outline" to="/carrito">
              Ver carrito
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
