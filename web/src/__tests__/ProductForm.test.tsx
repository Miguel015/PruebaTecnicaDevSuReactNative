// ensure tests use the root React instance
const rootReact = require('../../../node_modules/react');
jest.doMock('react', () => rootReact);
const React = require('react');
const rtl = require('@testing-library/react');
const { render, fireEvent, waitFor, cleanup } = rtl;

// mock navigation
let navMock = { navigate: jest.fn() };
jest.mock('../navigation', () => ({ useNav: () => navMock }));

// mock services
jest.mock('../services', () => ({
  createProduct: jest.fn(),
  call: jest.fn(),
  verifyId: jest.fn(),
}));

const { createProduct, call, verifyId } = require('../services');
const ProductForm = require('../views/ProductForm').default;

describe('ProductForm', () => {
  afterEach(() => { cleanup(); jest.resetAllMocks(); navMock.navigate = jest.fn(); });

  it('shows validation errors for empty fields on submit', async () => {
    render(React.createElement(ProductForm, { mode: 'create' }));

    const submit = rtl.screen.getByRole('button', { name: /Enviar/i });
    fireEvent.click(submit);

    expect(await rtl.screen.findByText(/ID es requerido/i)).toBeTruthy();
    expect(await rtl.screen.findByText(/Name es requerido/i)).toBeTruthy();
  });

  it('prevents create when id exists', async () => {
    (verifyId as jest.Mock).mockResolvedValueOnce(true);
    render(React.createElement(ProductForm, { mode: 'create' }));

    const textboxes = rtl.screen.getAllByRole('textbox');
    const idInput = textboxes[0];
    const nameInput = textboxes[1];
    fireEvent.change(idInput, { target: { value: 'p123' } });
    fireEvent.change(nameInput, { target: { value: 'Producto' } });
    // fill remaining required fields so validation passes
    const logoInput = rtl.screen.getAllByRole('textbox')[2];
    fireEvent.change(logoInput, { target: { value: 'https://example.com/logo.png' } });
    const textarea = rtl.screen.getAllByRole('textbox')[3];
    fireEvent.change(textarea, { target: { value: 'Descripcion larga de prueba' } });
    const dateEls = document.querySelectorAll('input[type="date"]');
    if (dateEls && dateEls.length > 0) {
      const today = new Date();
      const iso = today.toISOString().slice(0,10);
      fireEvent.change(dateEls[0], { target: { value: iso } });
    }

    const submit = rtl.screen.getByRole('button', { name: /Enviar/i });
    fireEvent.click(submit);

    await waitFor(() => expect(verifyId).toHaveBeenCalledWith('p123'));
    expect(await rtl.screen.findByText(/ID ya existe/i)).toBeTruthy();
  });

  it('shows server error message when createProduct fails', async () => {
    (verifyId as jest.Mock).mockResolvedValueOnce(false);
    (createProduct as jest.Mock).mockRejectedValueOnce(Object.assign(new Error('Bad Request'), { status: 400 }));

    render(React.createElement(ProductForm, { mode: 'create' }));

    const textboxes = rtl.screen.getAllByRole('textbox');
    fireEvent.change(textboxes[0], { target: { value: 'p124' } });
    fireEvent.change(textboxes[1], { target: { value: 'Producto' } });
    fireEvent.change(textboxes[2], { target: { value: 'https://ex/logo.png' } });
    fireEvent.change(textboxes[3], { target: { value: 'Descripcion larga de prueba' } });
    const dateEls = document.querySelectorAll('input[type="date"]');
    if (dateEls && dateEls.length > 0) {
      const iso = new Date().toISOString().slice(0,10);
      fireEvent.change(dateEls[0], { target: { value: iso } });
    }

    const submit = rtl.screen.getByRole('button', { name: /Enviar/i });
    fireEvent.click(submit);

    await waitFor(() => expect(verifyId).toHaveBeenCalledWith('p124'));
    expect(await rtl.screen.findByText(/Bad Request/i)).toBeTruthy();
  });

  it('shows load error message in edit mode when call returns 404', async () => {
    (call as jest.Mock).mockRejectedValueOnce(Object.assign(new Error('Not found'), { status: 404 }));

    render(React.createElement(ProductForm, { mode: 'edit', id: 'missing' }));

    expect(await rtl.screen.findByText(/Not found/i)).toBeTruthy();
  });
});
