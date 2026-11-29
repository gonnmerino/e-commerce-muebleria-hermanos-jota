import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useForm from '../hooks/useForm';
import Select from '../components/Select';
import {
  fetchProductById,
  fetchCategories,
  createProduct,
  updateProduct,
} from '../services/api';

const INITIAL_STATE = {
  nombre: '',
  precio: '',
  categoriaId: '',
  imagenUrl: '',
  descripcion: '',
  stock: '',
  destacado: false,
};

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { form, setForm, handleChange } = useForm(INITIAL_STATE);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch((err) => setError(err.message));
  }, []);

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
          destacado = false,
        }) =>
          setForm({
            nombre,
            precio,
            categoriaId: categoriaId?._id ?? '',
            imagenUrl,
            descripcion,
            stock,
            destacado,
          }),
      )
      .catch((err) => setError(err.message));
  }, [id, setForm]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        ...form,
        categoriaId: form.categoriaId || null,
        stock: form.stock === '' ? 0 : form.stock,
      };
      await (id ? updateProduct(id, data) : createProduct(data));
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="product-form">
      <header className="page-head">
        <h1 className="display">{id ? 'Editar producto' : 'Crear producto'}</h1>
      </header>

      <form className="form form-card form-wide" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="field">
            Nombre
            <input
              className="field-input"
              type="text"
              name="nombre"
              placeholder="Ej: Mesa de comedor"
              value={form.nombre}
              onChange={handleChange}
              required
            />
          </label>
          <label className="field">
            Precio
            <input
              className="field-input"
              type="number"
              name="precio"
              min="0"
              placeholder="Ej: 250000"
              value={form.precio}
              onChange={handleChange}
              required
            />
          </label>
          <div className="field">
            <span id="categoria-label">Categoría (opcional)</span>
            <Select
              labelledBy="categoria-label"
              placeholder="Sin categoría"
              value={form.categoriaId}
              onChange={(categoriaId) =>
                setForm((prev) => ({ ...prev, categoriaId }))
              }
              options={[
                { value: '', label: 'Sin categoría' },
                ...categories.map((category) => ({
                  value: category._id,
                  label: category.nombre,
                })),
              ]}
            />
          </div>
          <label className="field">
            Stock
            <input
              className="field-input"
              type="number"
              name="stock"
              min="0"
              placeholder="0"
              value={form.stock}
              onChange={handleChange}
            />
          </label>
        </div>

        <label className="field">
          Imagen (URL, opcional)
          <input
            className="field-input"
            type="text"
            name="imagenUrl"
            placeholder="https://... o /productos/archivo.webp"
            value={form.imagenUrl}
            onChange={handleChange}
          />
        </label>
        <label className="field">
          Descripción
          <textarea
            className="field-input"
            name="descripcion"
            placeholder="Materiales, medidas y detalles"
            rows="4"
            value={form.descripcion}
            onChange={handleChange}
          />
        </label>

        <label className="check">
          <input
            type="checkbox"
            checked={form.destacado}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, destacado: e.target.checked }))
            }
          />
          Mostrar en Destacados del inicio
        </label>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button type="submit" className="btn-dark">
            {id ? 'Guardar cambios' : 'Crear producto'}
          </button>
          <button
            type="button"
            className="btn-outline"
            onClick={() => navigate('/admin')}
          >
            Cancelar
          </button>
        </div>
      </form>
    </section>
  );
}
