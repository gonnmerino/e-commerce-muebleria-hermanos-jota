import { useState, useEffect } from 'react';
import AdminTabs from '../components/AdminTabs';
import useProducts from '../hooks/useProducts';
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../services/api';

const byName = (a, b) => a.nombre.localeCompare(b.nombre, 'es');

export default function AdminCategories() {
  const { products } = useProducts();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let ignore = false;

    fetchCategories()
      .then((data) => {
        if (!ignore) setCategories(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const countFor = (id) =>
    products.filter((product) => product.categoriaId?._id === id).length;

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const created = await createCategory({ nombre: newName });
      setCategories((prev) => [...prev, created].sort(byName));
      setNewName('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (category) => {
    setEditingId(category._id);
    setEditName(category.nombre);
    setError(null);
  };

  const cancelEdit = () => setEditingId(null);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const updated = await updateCategory(editingId, { nombre: editName });
      setCategories((prev) =>
        prev
          .map((category) => (category._id === updated._id ? updated : category))
          .sort(byName),
      );
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`¿Eliminar la categoría "${category.nombre}"?`)) return;
    setError(null);

    try {
      await deleteCategory(category._id);
      setCategories((prev) => prev.filter((item) => item._id !== category._id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="admin">
      <header className="page-head">
        <h1 className="display">Administrar categorías</h1>
      </header>

      <AdminTabs />

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          className="field-input"
          type="text"
          placeholder="Ej: Mesas"
          aria-label="Nombre de la nueva categoría"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          required
        />
        <button className="btn-dark" type="submit" disabled={saving}>
          Agregar categoría
        </button>
      </form>

      {error && <p className="form-error admin-error">{error}</p>}

      {loading ? (
        <p className="status-message">Cargando categorías…</p>
      ) : categories.length === 0 ? (
        <p className="status-message">Todavía no hay categorías.</p>
      ) : (
        <div className="admin-list">
          {categories.map((category) => {
            const count = countFor(category._id);
            const editing = editingId === category._id;

            return (
              <article key={category._id} className="category-row">
                {editing ? (
                  <form className="category-row-edit" onSubmit={handleUpdate}>
                    <input
                      className="field-input"
                      type="text"
                      placeholder="Nombre de la categoría"
                      aria-label={`Nuevo nombre de ${category.nombre}`}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Escape' && cancelEdit()}
                      autoFocus
                      required
                    />
                    <button
                      className="btn-dark btn-sm"
                      type="submit"
                      disabled={saving}
                    >
                      Guardar
                    </button>
                    <button
                      className="btn-outline btn-sm"
                      type="button"
                      onClick={cancelEdit}
                    >
                      Cancelar
                    </button>
                  </form>
                ) : (
                  <>
                    <h3>{category.nombre}</h3>
                    <span className="admin-row-stock">
                      {count} {count === 1 ? 'producto' : 'productos'}
                    </span>
                    <div className="admin-row-actions">
                      <button
                        className="btn-outline btn-sm"
                        type="button"
                        onClick={() => startEdit(category)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn-danger btn-sm"
                        type="button"
                        disabled={count > 0}
                        title={
                          count > 0
                            ? 'Tiene productos: movelos o eliminalos primero'
                            : undefined
                        }
                        onClick={() => handleDelete(category)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
