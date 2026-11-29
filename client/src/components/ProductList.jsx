import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from './ProductCard';
import Select from './Select';
import useProducts from '../hooks/useProducts';

const SORTS = {
  destacados: {
    label: 'Destacados',
    compare: (a, b) => Number(b.destacado) - Number(a.destacado),
  },
  menor: { label: 'Menor precio', compare: (a, b) => a.precio - b.precio },
  mayor: { label: 'Mayor precio', compare: (a, b) => b.precio - a.precio },
  nombre: {
    label: 'Nombre (A-Z)',
    compare: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
  },
};

const SORT_OPTIONS = Object.entries(SORTS).map(([value, { label }]) => ({
  value,
  label,
}));

export default function ProductList() {
  const { products, loading, error } = useProducts();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('destacados');
  const categoriaId = params.get('categoria') ?? '';

  const categories = useMemo(() => {
    const unique = new Map();
    products.forEach((product) => {
      if (product.categoriaId) {
        unique.set(product.categoriaId._id, product.categoriaId);
      }
    });
    return [...unique.values()].sort((a, b) =>
      a.nombre.localeCompare(b.nombre, 'es'),
    );
  }, [products]);

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return products
      .filter(
        (product) => !categoriaId || product.categoriaId?._id === categoriaId,
      )
      .filter((product) => !text || product.nombre.toLowerCase().includes(text))
      .sort(SORTS[sort].compare);
  }, [products, categoriaId, query, sort]);

  const selectCategory = (id) => {
    setParams(id ? { categoria: id } : {});
  };

  if (loading) return <p className="status-message">Cargando productos…</p>;
  if (error)
    return <p className="status-message error">Error al cargar: {error}</p>;

  return (
    <section className="catalog">
      <header className="page-head">
        <h1 className="display">Catálogo</h1>
      </header>

      <div className="catalog-toolbar">
        <div className="chips" role="group" aria-label="Categorías">
          <button
            type="button"
            className={`chip${categoriaId ? '' : ' is-active'}`}
            onClick={() => selectCategory('')}
          >
            Todos
          </button>
          {categories.map((category) => (
            <button
              key={category._id}
              type="button"
              className={`chip${categoriaId === category._id ? ' is-active' : ''}`}
              onClick={() => selectCategory(category._id)}
            >
              {category.nombre}
            </button>
          ))}
        </div>

        <div className="catalog-controls">
          <input
            className="field-input"
            type="search"
            placeholder="Buscar producto"
            aria-label="Buscar producto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Select
            ariaLabel="Ordenar por"
            value={sort}
            onChange={setSort}
            options={SORT_OPTIONS}
          />
        </div>
      </div>

      <p className="catalog-count">
        {visible.length} {visible.length === 1 ? 'producto' : 'productos'}
      </p>

      {visible.length === 0 ? (
        <p className="status-message">No hay productos que coincidan.</p>
      ) : (
        <div className="product-grid">
          {visible.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
