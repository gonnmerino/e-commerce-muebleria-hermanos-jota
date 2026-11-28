import { useState, useEffect } from 'react';
import { AuthContext } from './AuthContext';
import {
  TOKEN_KEY,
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
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, contrasena) => {
    const { token, usuario } = await loginUser({ email, contrasena });
    localStorage.setItem(TOKEN_KEY, token);
    setCurrentUser(usuario);
  };

  const register = async (data) => {
    await registerUser(data);
    await login(data.email, data.contrasena);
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
