import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import useProducts from '../hooks/useProducts';
import { fetchCategories } from '../services/api';
import { BRAND } from '../utils/brand';
import {
  IMAGES,
  unsplash,
  categoryImage,
} from '../utils/images';

export default function Home() {
  const { products } = useProducts();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const topCategories = categories
    .map((category) => ({
      category,
      count: products.filter(
        (product) => product.categoriaId?._id === category._id,
      ).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  const featured = [...products]
    .sort((a, b) => Number(b.destacado) - Number(a.destacado))
    .slice(0, 4);

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-frame">
          <img
            className="hero-image"
            src={unsplash(IMAGES.hero, 2000)}
            alt="Living con muebles de madera y luz natural"
            fetchPriority="high"
          />
          <div className="hero-shade" />
          <h1 className="hero-title">Hechos para quedarse</h1>
          <span className="hero-wordmark" aria-hidden="true">
            Jota
          </span>
          <Link className="btn-glass hero-cta" to="/productos">
            Ver colección
          </Link>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="container section">
          <div className="section-head section-head-row">
            <h2 className="display">Categorías</h2>
          </div>
          <div className="product-grid">
            {topCategories.map(({ category, count }, index) => (
              <Link
                key={category._id}
                className="category-card"
                to={`/productos?categoria=${category._id}`}
              >
                <span className="category-card-media">
                  <img
                    src={categoryImage(category.nombre, index)}
                    alt=""
                    loading="lazy"
                  />
                </span>
                <span className="category-card-body">
                  <span className="category-card-info">
                    <span className="category-card-name">
                      {category.nombre}
                    </span>
                    <span className="category-card-count">
                      {count} {count === 1 ? 'producto' : 'productos'}
                    </span>
                  </span>
                  <span className="category-card-arrow" aria-hidden="true">
                    →
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="container section">
          <div className="section-head section-head-row">
            <h2 className="display">Destacados</h2>
            <Link className="btn-dark" to="/productos">
              Ver todo el catálogo
            </Link>
          </div>
          <div className="product-grid">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      <section className="container section">
        <div className="banner">
          <img src={unsplash(IMAGES.banner, 1800)} alt="" loading="lazy" />
          <div className="banner-shade" />
          <div className="banner-content">
            <h2 className="display">Visitá la Casa Taller</h2>
            <address>
              {BRAND.direccion.map((linea) => (
                <span key={linea}>{linea}</span>
              ))}
              {BRAND.horarios.map((linea) => (
                <span key={linea}>{linea}</span>
              ))}
            </address>
            <Link className="btn-glass" to="/contacto">
              Contacto
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
