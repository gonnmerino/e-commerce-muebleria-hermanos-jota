import { useContext } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function GuestRoute() {
  const { currentUser, loading } = useContext(AuthContext);
  const { state } = useLocation();

  if (loading) return <p className="status-message">Cargando…</p>;

  return currentUser ? (
    <Navigate to={state?.from?.pathname ?? '/'} replace />
  ) : (
    <Outlet />
  );
}
