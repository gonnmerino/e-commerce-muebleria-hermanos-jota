import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProductList from './components/ProductList';
import ProductDetail from './components/ProductDetail';
import Cart from './components/Cart';
import ContactForm from './components/ContactForm';
import AdminRoute from './components/AdminRoute';
import ProtectedRoute from './components/ProtectedRoute';
import GuestRoute from './components/GuestRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import Admin from './pages/Admin';
import AdminCategories from './pages/AdminCategories';
import AdminOrders from './pages/AdminOrders';
import ProductFormPage from './pages/ProductFormPage';

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true });
    return () => lenis.destroy();
  }, []);

  return (
    <div className="app">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Navbar />

      <main
        id="contenido"
        tabIndex={-1}
        className={`main-content${pathname === '/' ? ' is-home' : ''}`}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/productos" element={<ProductList />} />
          <Route path="/productos/:id" element={<ProductDetail />} />
          <Route path="/carrito" element={<Cart />} />
          <Route path="/contacto" element={<ContactForm />} />
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Register />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/perfil" element={<Profile />} />
            <Route path="/mis-pedidos" element={<Orders />} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/categorias" element={<AdminCategories />} />
            <Route path="/admin/pedidos" element={<AdminOrders />} />
            <Route
              path="/admin/crear-producto"
              element={<ProductFormPage />}
            />
            <Route
              path="/admin/editar-producto/:id"
              element={<ProductFormPage />}
            />
          </Route>
          <Route
            path="*"
            element={<p className="status-message">Página no encontrada.</p>}
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
