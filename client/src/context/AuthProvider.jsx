import { useState, useEffect } from 'react';
import { AuthContext } from './AuthContext';
import {
  TOKEN_KEY,
  AUTH_EXPIRED_EVENT,
  fetchProfile,
  loginUser,
  registerUser,
} from '../services/api';

export default function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_KEY)),
  );

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;

    fetchProfile()
      .then(setCurrentUser)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleExpired = () => setCurrentUser(null);
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, []);

  const login = async (email, contrasena) => {
    const { token, usuario } = await loginUser({ email, contrasena });
    localStorage.setItem(TOKEN_KEY, token);
    setCurrentUser(usuario);
  };

  const register = async (data) => {
    await registerUser(data);
    try {
      await login(data.email, data.contrasena);
    } catch {
      throw new Error(
        'La cuenta se creó, pero no se pudo iniciar sesión. Ingresá desde "Iniciar sesión".',
      );
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setCurrentUser(null);
  };

  const isAdmin = currentUser?.rol === 'admin';

  return (
    <AuthContext
      value={{ currentUser, isAdmin, loading, login, register, logout }}
    >
      {children}
    </AuthContext>
  );
}
