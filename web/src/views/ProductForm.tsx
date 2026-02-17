import React, { useEffect, useState } from 'react';
import { createProduct, call, verifyId, Product } from '../services';
import { validateProductForCreate, ValidationErrors } from '../validators/productValidation';
import { useNav } from '../navigation';

export default function ProductForm({ id, mode }: { id?: string; mode: 'create' | 'edit' }) {
  const { navigate } = useNav();
  const [form, setForm] = useState<Product>({ id: '', name: '', description: '', logo: '', date_release: '', date_revision: '' });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    if (mode === 'edit' && id) {
      setLoading(true);
      try {
        const r = await call('/bp/products/' + encodeURIComponent(id));
        const data = (r && typeof r === 'object' && 'data' in (r as Record<string, unknown>)) ? ((r as Record<string, unknown>).data as Product) : null;
        if (data) setForm(data);
      } catch (e) {
        setMsg((e as Error).message || 'Error');
      } finally { setLoading(false); }
    }
  }

  useEffect(() => { load(); }, [id]);

  // auto-fill revision date when release changes
  useEffect(() => {
    const dr = form.date_release;
    if (!dr) return setForm((f: Product) => ({ ...f, date_revision: '' }));
    try {
      const d = new Date(dr);
      const rev = new Date(d);
      rev.setFullYear(d.getFullYear() + 1);
      const iso = rev.toISOString().slice(0,10);
      setForm((f: Product) => ({ ...f, date_revision: iso }));
    } catch(e) {
      setForm((f: Product) => ({ ...f, date_revision: '' }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.date_release]);

  async function handleSubmit() {
    setMsg(null); setErrors({});
    // validations
    const vals = validateProductForCreate(form);
    if (Object.keys(vals).length > 0) { setErrors(vals); return; }
    if (mode === 'create') {
      const exists = await verifyId(String(form.id));
      if (exists) { setErrors({ id: 'ID ya existe' }); return; }
    }

    try {
      if (mode === 'create') {
        await createProduct(form);
      } else {
        await call('/bp/products/' + encodeURIComponent(form.id), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      }
      navigate({ name: 'list' });
    } catch (e) {
      setMsg((e as Error).message || 'Error');
    }
  }

  return (
    <div className="page">
      <header className="detail-header">
        <button className="back-button" onClick={() => navigate({ name: 'list' })} aria-label="Volver">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
            <path d="M15 18l-6-6 6-6" stroke="#0f1724" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <div className="bank-logo">BANCO</div>
        <div className="header-spacer" />
      </header>
      <main className="detail-container form">
        <h2>{mode === 'create' ? 'Crear producto' : 'Editar producto'}</h2>

        <div className="field">
          <label htmlFor="prod-id">ID</label>
          <input id="prod-id" disabled={mode === 'edit'} value={form.id} onChange={e => setForm((f: Product) => ({ ...f, id: e.target.value }))} aria-invalid={!!errors.id} />
          {errors.id && <div className="error">{errors.id}</div>}
        </div>

        <div className="field">
          <label htmlFor="prod-name">Nombre</label>
          <input id="prod-name" value={form.name} onChange={e => setForm((f: Product) => ({ ...f, name: e.target.value }))} aria-invalid={!!errors.name} />
          {errors.name && <div className="error">{errors.name}</div>}
        </div>

        <div className="field">
          <label htmlFor="prod-logo">Logo URL</label>
          <input id="prod-logo" value={form.logo} onChange={e => setForm((f: Product) => ({ ...f, logo: e.target.value }))} aria-invalid={!!errors.logo} />
          {errors.logo && <div className="error">{errors.logo}</div>}
        </div>

        <div className="field">
          <label htmlFor="prod-desc">Descripción</label>
          <textarea id="prod-desc" value={form.description} onChange={e => setForm((f: Product) => ({ ...f, description: e.target.value }))} aria-invalid={!!errors.description} />
          {errors.description && <div className="error">{errors.description}</div>}
        </div>

        <div className="field">
          <label htmlFor="prod-release">Fecha liberación</label>
          <input id="prod-release" type="date" value={form.date_release} onChange={e => setForm((f: Product) => ({ ...f, date_release: e.target.value }))} aria-invalid={!!errors.date_release} />
          {errors.date_release && <div className="error">{errors.date_release}</div>}
        </div>

        <div className="field">
          <label htmlFor="prod-revision">Fecha revisión</label>
          <input id="prod-revision" type="date" value={form.date_revision} onChange={e => setForm((f: Product) => ({ ...f, date_revision: e.target.value }))} aria-invalid={!!errors.date_revision} disabled={!!form.date_release} />
          {errors.date_revision && <div className="error">{errors.date_revision}</div>}
        </div>

        <div style={{ marginTop:12 }}>
          <button className="btn primary" onClick={handleSubmit}>{mode === 'create' ? 'Enviar' : 'Enviar'}</button>
          <button className="btn secondary" onClick={() => setForm({ id:'', name:'', description:'', logo:'', date_release:'', date_revision:'' })} style={{ marginLeft:8 }}>Reiniciar</button>
        </div>
        {msg && <div className="error">{msg}</div>}
      </main>
    </div>
  );
}
