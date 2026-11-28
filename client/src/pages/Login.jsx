import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useForm from '../hooks/useForm';
import { AuthContext } from '../context/AuthContext';

const INITIAL_STATE = { email: '', contrasena: '' };

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const { form, handleChange } = useForm(INITIAL_STATE);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await login(form.email, form.contrasena);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="contact">
      <h2>Iniciar sesión</h2>
      <form className="contact-form" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            name="contrasena"
            value={form.contrasena}
            onChange={handleChange}
            required
          />
        </label>

        {error && <p className="status-message error">{error}</p>}

        <button type="submit" className="btn-primary">
          Ingresar
        </button>
      </form>
      <p className="status-message">
        ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
      </p>
    </section>
  );
}
