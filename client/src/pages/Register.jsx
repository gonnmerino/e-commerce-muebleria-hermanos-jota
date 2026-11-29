import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import useForm from '../hooks/useForm';
import { AuthContext } from '../context/AuthContext';
import { IMAGES, unsplash } from '../utils/images';

const INITIAL_STATE = { nombre: '', email: '', contrasena: '' };

export default function Register() {
  const { register } = useContext(AuthContext);
  const { form, handleChange } = useForm(INITIAL_STATE);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await register(form);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <section className="split">
      <div className="split-media">
        <img src={unsplash(IMAGES.auth, 1200)} alt="" />
      </div>

      <div className="split-body">
        <div className="form-card">
          <h1 className="display">Crear cuenta</h1>
          <form className="form" onSubmit={handleSubmit}>
            <label className="field">
              Nombre
              <input
                className="field-input"
                type="text"
                name="nombre"
                placeholder="Tu nombre"
                autoComplete="name"
                value={form.nombre}
                onChange={handleChange}
                required
              />
            </label>
            <label className="field">
              Email
              <input
                className="field-input"
                type="email"
                name="email"
                placeholder="nombre@email.com"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </label>
            <label className="field">
              Contraseña
              <input
                className="field-input"
                type="password"
                name="contrasena"
                placeholder="Tu contraseña"
                autoComplete="new-password"
                minLength="6"
                value={form.contrasena}
                onChange={handleChange}
                required
              />
              <span className="field-hint">Mínimo 6 caracteres.</span>
            </label>

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="btn-dark" disabled={submitting}>
              {submitting ? 'Creando cuenta…' : 'Crear cuenta'}
            </button>
          </form>
          <p className="form-alt">
            ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
