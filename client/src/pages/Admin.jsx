import { Link } from 'react-router-dom';
import AdminTabs from '../components/AdminTabs';
import useProducts from '../hooks/useProducts';
import { deleteProduct } from '../services/api';
import { formatPrice } from '../utils/formatPrice';
import { isCutout } from '../utils/images';
import ProductImage from '../components/ProductImage';

export default function Admin() {
  const { products, setProducts, loading, error } = useProducts();

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este producto?')) return;

    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((product) => product._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p className="status-message">Cargando productos…</p>;
  if (error)
    return <p className="status-message error">Error al cargar: {error}</p>;

  return (
    <section className="admin">
      <header className="page-head page-head-row">
        <div>
          <h1 className="display">Administrar productos</h1>
        </div>
        <Link className="btn-dark" to="/admin/crear-producto">
          Crear producto
        </Link>
      </header>

      <AdminTabs />

      {products.length === 0 ? (
        <p className="status-message">Todavía no hay productos.</p>
      ) : (
        <div className="admin-list">
          {products.map((product) => (
            <article key={product._id} className="admin-row">
              <div
                className={`admin-row-media${isCutout(product.imagenUrl) ? ' is-cutout' : ''}`}
              >
                <ProductImage src={product.imagenUrl} loading="lazy" />
              </div>
              <div className="admin-row-info">
                <h3>{product.nombre}</h3>
                <span className="product-category">
                  {product.categoriaId?.nombre}
                </span>
                {product.destacado && <span className="tag">Destacado</span>}
              </div>
              <span className="admin-row-price">
                {formatPrice(product.precio)}
              </span>
              <span className="admin-row-stock">Stock: {product.stock ?? 0}</span>
              <div className="admin-row-actions">
                <Link
                  className="btn-outline btn-sm"
                  to={`/admin/editar-producto/${product._id}`}
                >
                  Editar
                </Link>
                <button
                  className="btn-danger btn-sm"
                  type="button"
                  onClick={() => handleDelete(product._id)}
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
