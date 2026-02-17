import React, { useEffect, useState } from 'react';
import { listProducts, Product } from '../services';
import { useNav } from '../navigation';

export default function ListView() {
  const { navigate } = useNav();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const r = await listProducts();
      setItems(r || []);
    } catch (e: unknown) {
      setError((e as Error).message || 'Error');
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  const filtered = items.filter(i => i.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="page">
      <header>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontWeight: 800, fontSize: 20 }}>BANCO</div>
        </div>
        <div className="header-actions">
          <div className="count">{items.length} productos</div>
          <button className="btn secondary" onClick={load}>Actualizar</button>
        </div>
      </header>

      <div style={{ marginTop: 12 }}>
        <input placeholder="Buscar" value={q} onChange={e => setQ(e.target.value)} style={{ width: '100%', padding:8, borderRadius:6, border:'1px solid #ddd' }} />
      </div>

      <section style={{ marginTop: 12 }}>
        {loading && <div>Loading...</div>}
        {!loading && error && <div className="error">{error}</div>}
        {!loading && !error && filtered.length === 0 && <div className="small">No hay productos</div>}
        <div style={{ marginTop: 12 }}>
          {filtered.map(i => (
            <div key={i.id} className="card" style={{ padding:12, borderRadius:8, border:'1px solid #eee', marginBottom:10, display:'flex', alignItems:'center', justifyContent:'space-between' }} onClick={() => navigate({ name: 'detail', id: i.id })}>
              <div>
                <div style={{ fontWeight:700 }}>{i.name}</div>
                <div style={{ color:'#666', fontSize:13 }}>{i.id}</div>
              </div>
              <div style={{ color:'#999' }}>›</div>
            </div>
          ))}
        </div>
      </section>

      <button className="btn primary fab" onClick={() => navigate({ name: 'create' })}>Agregar</button>
    </div>
  );
}
