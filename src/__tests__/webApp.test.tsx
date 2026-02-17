import React from 'react';
import * as rtl from '@testing-library/react';
import { act } from '@testing-library/react';
import { fireEvent } from '@testing-library/dom';
import '@testing-library/jest-dom';
import App from '../webApp';

// Mock fetch globally
const gf = global as unknown as { fetch: jest.Mock };

describe('web App basic flows', () => {
  beforeEach(() => {
    gf.fetch = jest.fn();
  });

  test('lists products and creates a product flow', async () => {
    // first call: listProducts -> returns two items
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify({ data: [{ id: 'p1', name: 'P1', description: '', logo: '', date_release: '', date_revision: '' }] }) });
    let container!: HTMLElement;
    let findByText!: (text: RegExp) => Promise<HTMLElement>;
    await act(async () => {
      const res = rtl.render(<App />);
      container = res.container;
      findByText = res.findByText;
    });
    expect(await findByText(/Productos/i)).toBeTruthy();
    await findByText(/P1/);

    // verifyId call
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify(false) });
    // create call
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 201, text: async () => JSON.stringify({ data: { id: 'test', name: 'Integration Test', description: '', logo: '', date_release: '', date_revision: '' } }) });

    const idInput = container.querySelector('input[placeholder="id"]') as HTMLInputElement;
    const nameInput = container.querySelector('input[placeholder="name"]') as HTMLInputElement;
    if (!idInput || !nameInput) throw new Error('inputs not found');
    fireEvent.input(idInput, { target: { value: 'test' } });
    fireEvent.input(nameInput, { target: { value: 'Integration Test' } });

    // click Crear button (assume it's the first button in the form)
    const buttons = Array.from(container.querySelectorAll('button')) as HTMLButtonElement[];
    const crearBtn = buttons.find(b => /Crear/.test(b.textContent || ''));
    if (!crearBtn) throw new Error('Crear button not found');
    fireEvent.click(crearBtn);

    await findByText(/Creado/);
  });
});
