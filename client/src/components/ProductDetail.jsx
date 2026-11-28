import { useState, useEffect, useContext } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { fetchProductById } from '../services/api';
import { formatPrice } from '../utils/formatPrice';

export default function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useContext(CartContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  if (loading) return <p className="status-message">Cargando producto…</p>;
  if (error) return <p className="status-message error">{error}</p>;

  return (
    <section className="product-detail">
      <Link className="btn-back" to="/productos">
        ← Volver al catálogo
      </Link>

      <div className="product-detail-content">
        <div className="product-detail-img">
          <img src={product.imagenUrl} alt={product.nombre} />
        </div>
        <div className="product-detail-info">
          <span className="product-category">{product.categoriaId?.nombre}</span>
          <h2>{product.nombre}</h2>
          <p className="product-price">{formatPrice(product.precio)}</p>
          <p className="product-description">{product.descripcion}</p>
          <button className="btn-primary" onClick={() => addItem(product)}>
            Agregar al carrito
          </button>
        </div>
      </div>
    </section>
  );
}
