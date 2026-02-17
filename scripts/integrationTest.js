const BASE = 'http://localhost:3002';

function todayStr() {
  return new Date().toISOString().slice(0,10);
}

function addYear(dateStr) {
  const d = new Date(dateStr);
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0,10);
}

async function req(path, opts) {
  const res = await fetch(`${BASE}${path}`, opts);
  const text = await res.text();
  let json;
  try { json = text ? JSON.parse(text) : null; } catch(e) { json = text; }
  return { ok: res.ok, status: res.status, body: json };
}

async function run() {
  console.log('Starting integration test against', BASE);
  try {
    console.log('1) GET /bp/products');
    const list = await req('/bp/products');
    console.log(' status', list.status);
    console.log(' body sample', Array.isArray(list.body?.data) ? `found ${list.body.data.length} items` : typeof list.body);

    const id = 'test' + Date.now().toString().slice(-6);
    const release = todayStr();
    const revision = addYear(release);
    const payload = { id, name: 'Integration Test Product', description: 'Created by integration test', logo: 'http://example.com/logo.png', date_release: release, date_revision: revision };

    console.log('2) GET /bp/products/verification/:id (should be false) for', id);
    const v = await req(`/bp/products/verification/${id}`);
    console.log(' status', v.status, 'body', v.body);

    console.log('3) POST /bp/products create');
    const create = await req('/bp/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    console.log(' status', create.status, 'body', create.body);

    console.log('4) GET /bp/products (after create)');
    const list2 = await req('/bp/products');
    console.log(' status', list2.status, 'total', Array.isArray(list2.body?.data) ? list2.body.data.length : 'unknown');

    console.log('5) GET /bp/products/:id');
    const get = await req(`/bp/products/${id}`);
    console.log(' status', get.status, 'body', get.body);

    console.log('6) PUT /bp/products/:id update');
    const updated = { ...payload, name: 'Integration Test Product - Updated' };
    const put = await req(`/bp/products/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updated) });
    console.log(' status', put.status, 'body', put.body);

    console.log('7) DELETE /bp/products/:id');
    const del = await req(`/bp/products/${id}`, { method: 'DELETE' });
    console.log(' status', del.status, 'body', del.body);

    console.log('Integration test finished.');
  } catch (err) {
    console.error('Integration test failed:', err);
  }
}

run();
