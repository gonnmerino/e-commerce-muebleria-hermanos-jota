import { useState } from 'react';
import useForm from '../hooks/useForm';
import { IMAGES, unsplash } from '../utils/images';
import { BRAND } from '../utils/brand';

const INITIAL_STATE = { nombre: '', email: '', mensaje: '' };

export default function ContactForm() {
  const { form, setForm, handleChange } = useForm(INITIAL_STATE);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.nombre.trim() || !form.email.trim() || !form.mensaje.trim()) {
      return;
    }

    setSent(true);
    setForm(INITIAL_STATE);
  };

  return (
    <section className="split">
      <div className="split-media">
        <img src={unsplash(IMAGES.contact, 1200)} alt="" />
      </div>

      <div className="split-body">
        {sent ? (
          <div className="form-card">
            <h1 className="display">Mensaje enviado</h1>
            <p className="form-lead">Te responderemos a la brevedad.</p>
            <button
              className="btn-outline"
              type="button"
              onClick={() => setSent(false)}
            >
              Enviar otro mensaje
            </button>
          </div>
        ) : (
          <div className="form-card">
            <h1 className="display">Contacto</h1>
            <form className="form" onSubmit={handleSubmit}>
              <label className="field">
                Nombre
                <input
                  className="field-input"
                  type="text"
                  name="nombre"
                  placeholder="Tu nombre"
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
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </label>
              <label className="field">
                Mensaje
                <textarea
                  className="field-input"
                  name="mensaje"
                  placeholder="Escribí tu consulta"
                  rows="5"
                  value={form.mensaje}
                  onChange={handleChange}
                  required
                />
              </label>
              <button type="submit" className="btn-dark">
                Enviar mensaje
              </button>
            </form>
            <ul className="contact-list">
              <li>
                <span>Casa Taller</span>
                <span>{BRAND.direccion.join(', ')}</span>
              </li>
              <li>
                <span>Horarios</span>
                <span>{BRAND.horarios.join(' · ')}</span>
              </li>
              <li>
                <span>Email</span>
                <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
              </li>
              <li>
                <span>WhatsApp</span>
                <a href={BRAND.whatsappUrl} target="_blank" rel="noreferrer">
                  {BRAND.whatsapp}
                </a>
              </li>
              <li>
                <span>Instagram</span>
                <a href={BRAND.instagramUrl} target="_blank" rel="noreferrer">
                  {BRAND.instagram}
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
