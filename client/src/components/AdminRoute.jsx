import { useContext } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function AdminRoute() {
  const { currentUser, isAdmin, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) return <p className="status-message">Cargando…</p>;
  if (!currentUser)
    return <Navigate to="/login" replace state={{ from: location }} />;

  return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}
