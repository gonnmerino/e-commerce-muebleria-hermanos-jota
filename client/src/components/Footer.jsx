import { Link } from 'react-router-dom';
import Logo from './Logo';
import { BRAND } from '../utils/brand';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <Logo size={140} />

        <nav className="footer-col" aria-label="Pie de página">
          <h2>Tienda</h2>
          <Link to="/productos">Catálogo</Link>
          <Link to="/carrito">Carrito</Link>
          <Link to="/mis-pedidos">Mis pedidos</Link>
          <Link to="/contacto">Contacto</Link>
        </nav>

        <div className="footer-col">
          <h2>Casa Taller</h2>
          {BRAND.direccion.map((linea) => (
            <span key={linea}>{linea}</span>
          ))}
          {BRAND.horarios.map((linea) => (
            <span key={linea}>{linea}</span>
          ))}
        </div>

        <div className="footer-col">
          <h2>Contacto</h2>
          <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
          <a href={BRAND.whatsappUrl} target="_blank" rel="noreferrer">
            {BRAND.whatsapp}
          </a>
          <a href={BRAND.instagramUrl} target="_blank" rel="noreferrer">
            {BRAND.instagram}
          </a>
        </div>
      </div>
      <p className="footer-copy">
        © {new Date().getFullYear()} Hermanos Jota
      </p>
    </footer>
  );
}
