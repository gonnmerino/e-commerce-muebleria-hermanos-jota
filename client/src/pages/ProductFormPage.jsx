import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useForm from '../hooks/useForm';
import {
  fetchProductById,
  createProduct,
  updateProduct,
} from '../services/api';

const INITIAL_STATE = {
  nombre: '',
  precio: '',
  categoriaId: '',
  imagenUrl: '',
  descripcion: '',
  stock: 0,
};

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { form, setForm, handleChange } = useForm(INITIAL_STATE);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    fetchProductById(id)
      .then(
        ({
          nombre,
          precio,
          categoriaId,
          imagenUrl = '',
          descripcion = '',
          stock = 0,
        }) =>
          setForm({
            nombre,
            precio,
            categoriaId: categoriaId?._id ?? '',
            imagenUrl,
            descripcion,
            stock,
          }),
      )
      .catch((err) => setError(err.message));
  }, [id, setForm]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await (id ? updateProduct(id, form) : createProduct(form));
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="contact">
      <h2>{id ? 'Editar producto' : 'Crear producto'}</h2>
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
          Precio
          <input
            type="number"
            name="precio"
            min="0"
            value={form.precio}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Categoría
          <input
            type="text"
            name="categoriaId"
            value={form.categoriaId}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Imagen (URL)
          <input
            type="text"
            name="imagenUrl"
            value={form.imagenUrl}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Descripción
          <textarea
            name="descripcion"
            rows="4"
            value={form.descripcion}
            onChange={handleChange}
          />
        </label>
        <label>
          Stock
          <input
            type="number"
            name="stock"
            min="0"
            value={form.stock}
            onChange={handleChange}
          />
        </label>

        {error && <p className="status-message error">{error}</p>}

        <button type="submit" className="btn-primary">
          {id ? 'Guardar cambios' : 'Crear producto'}
        </button>
      </form>
    </section>
  );
}
