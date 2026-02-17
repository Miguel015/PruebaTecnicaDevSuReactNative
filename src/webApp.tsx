import React, { useEffect, useState, useRef } from 'react';
// require react-dom at runtime to avoid missing @types in the test environment
// @ts-ignore
const { flushSync } = require('react-dom');
import { listProducts, createProduct, verifyId } from '../web/src/services';
import { validateId, validateName, ValidationErrors } from './features/products/validators/productValidation';

type Product = { id: string; name: string; description: string; logo: string; date_release: string; date_revision: string };

export default function WebApp() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<Partial<Product>>({ id: '', name: '', description: '', logo: '', date_release: '', date_revision: '' });
  const [msg, setMsg] = useState<string | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});

  async function load() {
    setLoading(true);
    setMsg(null);
    try {
      const res = await listProducts();
      if (mountedRef.current) flushSync(() => setItems(res));
    } catch (e: unknown) {
      const err = e as Error;
      if (mountedRef.current) flushSync(() => setMsg(err.message || 'Error'));
    } finally { if (mountedRef.current) flushSync(() => setLoading(false)); }
  }

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    void load();
    return () => { mountedRef.current = false; };
  }, []);

  async function handleCreate() {
    setMsg(null);
    setErrors({});
    if (!form.id) { setMsg('Falta id'); return; }
    const exists = await verifyId(String(form.id));
    if (exists) { setMsg('ID ya existe'); return; }
    try {
      await createProduct(form as Product);
      flushSync(() => setForm({ id: '', name: '', description: '', logo: '', date_release: '', date_revision: '' }));
      await load();
      flushSync(() => setMsg('Creado'));
    } catch (e: unknown) {
      const err = e as Error;
      flushSync(() => setMsg(err.message || 'Error crear'));
    }
  }

  const [selected, setSelected] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);

  async function confirmDelete() {
    if (!selected) return;
    try {
      await fetch('http://localhost:3002/bp/products/' + encodeURIComponent(selected.id), { method: 'DELETE' });
      setShowModal(false);
      setSelected(null);
      await load();
    } catch (e) { flushSync(() => setMsg('Error eliminando')); }
  }

  return (
    <div className="page">
      <header>
        <h1>Productos</h1>
        <button onClick={load}>Actualizar</button>
      </header>

      <div className="layout">
        <div className="left">
          <section className="list">
            {loading ? (<div>Loading...</div>) : (
              <ul>
                {items.map(i => (
                  <li key={i.id} onClick={() => setSelected(i)} style={{ cursor: 'pointer' }}>
                    <strong>{i.name}</strong> <small>({i.id})</small>
                    <div className="small">{i.description}</div>
                  </li>
                ))}
              </ul>
            )}
            {!loading && items.length === 0 && <div className="small">No hay productos</div>}
          </section>
        </div>

        <div className="right">
          <section className="form">
        <h2>Crear producto</h2>
        <label>Id (3-10 chars)
          <input placeholder="id" title="Ej: prod01" value={form.id} onChange={e => setForm(f => ({ ...f, id: e.target.value }))} aria-invalid={!!errors.id} />
        </label>
        {errors.id && <div className="error">{errors.id}</div>}

        <label>Nombre
          <input placeholder="name" title="Nombre del producto (min 5 chars)" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} aria-invalid={!!errors.name} />
        </label>
        {errors.name && <div className="error">{errors.name}</div>}

        <label>Logo URL
          <input placeholder="logo url" title="https://.../logo.png" value={form.logo} onChange={e => setForm(f => ({ ...f, logo: e.target.value }))} aria-invalid={!!errors.logo} />
        </label>
        {errors.logo && <div className="error">{errors.logo}</div>}

        <label>Descripción
          <textarea placeholder="description" title="Descripción (10-200 chars)" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} aria-invalid={!!errors.description} />
        </label>
        {errors.description && <div className="error">{errors.description}</div>}

        <label>Fecha liberación
          <input type="date" placeholder="date_release" value={form.date_release} onChange={e => setForm(f => ({ ...f, date_release: e.target.value }))} aria-invalid={!!errors.date_release} />
        </label>
        {errors.date_release && <div className="error">{errors.date_release}</div>}

        <label>Fecha revisión
          <input type="date" placeholder="date_revision" title="Fecha revisión (1 año después)" value={form.date_revision} onChange={e => setForm(f => ({ ...f, date_revision: e.target.value }))} aria-invalid={!!errors.date_revision} />
        </label>
        {errors.date_revision && <div className="error">{errors.date_revision}</div>}
        <div>
          <button onClick={handleCreate}>Crear</button>
        </div>
        {msg && <div className="msg">{msg}</div>}
          </section>

          <section className="detail">
            {selected ? (
              <div>
                <h3>{selected.name}</h3>
                <div>ID: {selected.id}</div>
                <img src={selected.logo} alt="logo" style={{ width:120, marginTop:12 }} />
                <p className="small">{selected.description}</p>
                <div style={{ marginTop:12 }}>
                  <button className="btn secondary" onClick={() => { /* editar placeholder */ }}>Editar</button>
                  <button className="btn" style={{ marginLeft:8 }} onClick={() => setShowModal(true)}>Eliminar</button>
                </div>
              </div>
            ) : (
              <div className="small">Selecciona un producto para ver detalle</div>
            )}
          </section>
        </div>
      </div>

      {showModal && (
        <div className="modal" role="dialog" aria-modal="true">
          <div className="sheet">
            <h4>¿Estás seguro de eliminar el producto {selected?.name}?</h4>
            <div className="actions">
              <button className="confirm" onClick={confirmDelete}>Confirmar</button>
              <button className="cancel" onClick={() => setShowModal(false)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
