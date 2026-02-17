const express = require('express');
const app = express();
app.use(express.json());
// Allow CORS for local dev (frontend at :5173)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Swagger
let swaggerUi;
let swaggerJsdoc;
try {
  swaggerUi = require('swagger-ui-express');
  swaggerJsdoc = require('swagger-jsdoc');
} catch (e) {
  // swagger packages may not be installed yet
}

const PORT = 3002;

const placeholderLogo = "data:image/svg+xml;utf8,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='100'%20height='80'%3E%3Crect%20fill='%23e6e6e6'%20width='100%25'%20height='100%25'/%3E%3Ctext%20x='50%25'%20y='50%25'%20dominant-baseline='middle'%20text-anchor='middle'%20fill='%23999'%20font-size='12'%3ENO%20LOGO%3C/text%3E%3C/svg%3E";

let products = [
  { id: 'prd1', name: 'Producto 1', description: 'Desc 1', logo: placeholderLogo, date_release: '2024-01-01', date_revision: '2025-01-01' },
  { id: 'prd2', name: 'Producto 2', description: 'Desc 2', logo: placeholderLogo, date_release: '2024-06-01', date_revision: '2025-06-01' }
];

app.get('/bp/products', (req, res) => {
  res.json({ data: products });
});

app.get('/bp/products/verification/:id', (req, res) => {
  const { id } = req.params;
  const exists = products.some(p => p.id === id);
  res.json(exists);
});

app.get('/bp/products/:id', (req, res) => {
  const { id } = req.params;
  const p = products.find(x => x.id === id);
  if (!p) return res.status(404).json({ message: 'Not found' });
  res.json({ data: p });
});

app.post('/bp/products', (req, res) => {
  const body = req.body;
  if (!body || !body.id) return res.status(400).json({ message: 'Invalid' });
  if (products.some(p => p.id === body.id)) return res.status(400).json({ message: 'Exists' });
  products.push(body);
  res.status(201).json({ data: body });
});

app.put('/bp/products/:id', (req, res) => {
  const { id } = req.params;
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  products[idx] = { ...products[idx], ...req.body };
  res.json({ data: products[idx] });
});

app.delete('/bp/products/:id', (req, res) => {
  const { id } = req.params;
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  products.splice(idx, 1);
  res.json({});
});

// OpenAPI spec (basic)
const openapi = {
  openapi: '3.0.0',
  info: { title: 'Products API (mock)', version: '1.0.0' },
  paths: {
    '/bp/products': {
      get: { summary: 'List products', responses: { '200': { description: 'OK' } } },
      post: { summary: 'Create product', responses: { '201': { description: 'Created' }, '400': { description: 'Bad Request' } } }
    },
    '/bp/products/verification/{id}': {
      get: { summary: 'Verify id exists', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'boolean' } } }
    },
    '/bp/products/{id}': {
      get: { summary: 'Get product', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'OK' }, '404': { description: 'Not found' } } },
      put: { summary: 'Update product', responses: { '200': { description: 'OK' }, '404': { description: 'Not found' } } },
      delete: { summary: 'Delete product', responses: { '200': { description: 'OK' }, '404': { description: 'Not found' } } }
    }
  }
};

app.get('/openapi.json', (req, res) => res.json(openapi));

if (swaggerUi) {
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));
}

app.listen(PORT, () => console.log('Backend mock running on port', PORT));
