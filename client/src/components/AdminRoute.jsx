import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function AdminRoute() {
  const { isAdmin, loading } = useContext(AuthContext);

  if (loading) return <p className="status-message">Cargando…</p>;

  return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}
