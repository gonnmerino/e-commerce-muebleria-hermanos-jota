import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import useForm from '../hooks/useForm';
import { AuthContext } from '../context/AuthContext';
import { IMAGES, unsplash } from '../utils/images';

const INITIAL_STATE = { email: '', contrasena: '' };

export default function Login() {
  const { login } = useContext(AuthContext);
  const { form, handleChange } = useForm(INITIAL_STATE);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await login(form.email, form.contrasena);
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
          <h1 className="display">Iniciar sesión</h1>
          <form className="form" onSubmit={handleSubmit}>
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
                autoComplete="current-password"
                value={form.contrasena}
                onChange={handleChange}
                required
              />
            </label>

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="btn-dark" disabled={submitting}>
              {submitting ? 'Ingresando…' : 'Ingresar'}
            </button>
          </form>
          <p className="form-alt">
            ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
