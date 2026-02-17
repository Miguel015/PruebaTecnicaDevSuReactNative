import React, { useEffect, useState } from 'react';
import { call, Product } from '../services';
import { useNav } from '../navigation';
import DeleteModal from '../components/DeleteModal';

export default function DetailView({ id }: { id?: string }) {
  const { navigate } = useNav();
  const [item, setItem] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [imgOk, setImgOk] = useState(true);

  async function load() {
    if (!id) return;
    setLoading(true); setError(null);
    try {
      // debug: log load start
      // eslint-disable-next-line no-console
      console.log('DetailView.load start', id);
      const r = await call('/bp/products/' + encodeURIComponent(id));
      // debug: log result
      // eslint-disable-next-line no-console
      console.log('DetailView.load result', r);
      setItem((r && typeof r === 'object' && 'data' in (r as Record<string, unknown>)) ? ((r as Record<string, unknown>).data as Product) : null);
      setImgOk(true);
    } catch (e: unknown) {
      // surface errors for tests
      // eslint-disable-next-line no-console
      console.error('DetailView.load error:', e);
      setError((e as Error).message || 'Error');
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [id]);

  async function doDelete() {
    if (!id) return;
    try {
      await call('/bp/products/' + encodeURIComponent(id), { method: 'DELETE' });
      setShowModal(false);
      navigate({ name: 'list' });
    } catch (e: unknown) {
      setError((e as Error).message || 'Error eliminar');
    }
  }

  if (loading) return <div className="page"><div>Loading...</div></div>;
  if (error) return <div className="page"><div className="error">{error}</div></div>;
  if (!item) return <div className="page"><div className="small">Producto no encontrado</div></div>;

  return (
    <div className="page detail-page">
      <header className="detail-header">
        <button className="back-button" onClick={() => navigate({ name: 'list' })} aria-label="Volver">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="icon icon-tabler icons-tabler-outline icon-tabler-chevron-left">
            <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
            <path d="M15 6l-6 6l6 6" />
          </svg>
        </button>
        <div className="bank-logo">BANCO</div>
        <div className="header-spacer" />
      </header>

      <main className="detail-container">
        <div className="detail-id">{item.id}</div>
        <div className="detail-name">{item.name}</div>

        <div className="detail-image-wrap">
          {item.logo && imgOk ? (
            <img src={item.logo} alt="logo" className="detail-image" onError={() => setImgOk(false)} />
          ) : (
            <div className="detail-image placeholder">Sin imagen</div>
          )}
        </div>

        <p className="detail-desc">{item.description}</p>

        <div className="detail-dates">
          <div>Fecha liberación: <span className="muted">{item.date_release}</span></div>
          <div>Fecha revisión: <span className="muted">{item.date_revision}</span></div>
        </div>

        <div className="detail-actions">
          <button className="btn secondary full" onClick={() => navigate({ name: 'edit', id: item.id })}>Editar</button>
          <button className="btn danger full" onClick={() => setShowModal(true)}>Eliminar</button>
        </div>
      </main>

      {showModal && <DeleteModal name={item.name} onConfirm={doDelete} onCancel={() => setShowModal(false)} />}
    </div>
  );
}
