import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useForm from '../hooks/useForm';
import { AuthContext } from '../context/AuthContext';

const INITIAL_STATE = { nombre: '', email: '', contrasena: '' };

export default function Register() {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const { form, handleChange } = useForm(INITIAL_STATE);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="contact">
      <h2>Crear cuenta</h2>
      <form className="contact-form" onSubmit={handleSubmit}>
        <label>
          Nombre
          <input
            type="text"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            required
          />
        </label>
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
            minLength="6"
            value={form.contrasena}
            onChange={handleChange}
            required
          />
        </label>

        {error && <p className="status-message error">{error}</p>}

        <button type="submit" className="btn-primary">
          Crear cuenta
        </button>
      </form>
      <p className="status-message">
        ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
      </p>
    </section>
  );
}
