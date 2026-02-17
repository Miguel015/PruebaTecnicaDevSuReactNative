import React from 'react';
import { render, fireEvent, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import WebApp from '../webApp';

const gf = global as unknown as { fetch: jest.Mock };

describe('webApp extra branches', () => {
  beforeEach(() => { gf.fetch = jest.fn(); });

  test('shows "Falta id" when creating without id', async () => {
    // initial load returns empty list
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify({ data: [] }) });
    let findByText!: (text: RegExp) => Promise<HTMLElement>;
    await act(async () => { const res = render(<WebApp />); findByText = res.findByText; });
    await findByText(/Productos/);

    const crearBtn = screen.getByText('Crear');
    await act(async () => { fireEvent.click(crearBtn); });

    expect(await screen.findByText('Falta id')).toBeInTheDocument();
  });

  test('shows "ID ya existe" when verifyId returns true', async () => {
    // load
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify({ data: [] }) });
    let container!: HTMLElement;
    let findByText!: (text: RegExp) => Promise<HTMLElement>;
    await act(async () => { const res = render(<WebApp />); container = res.container; findByText = res.findByText; });
    await findByText(/Productos/);

    // verifyId -> true
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify(true) });

    const idInput = container.querySelector('input[placeholder="id"]') as HTMLInputElement;
    const nameInput = container.querySelector('input[placeholder="name"]') as HTMLInputElement;
    fireEvent.input(idInput, { target: { value: 'exists' } });
    fireEvent.input(nameInput, { target: { value: 'n' } });

    const crearBtn = screen.getByText('Crear');
    await act(async () => { fireEvent.click(crearBtn); });

    expect(await screen.findByText('ID ya existe')).toBeInTheDocument();
  });

  test('create error path sets message', async () => {
    // load
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify({ data: [] }) });
    let container!: HTMLElement;
    let findByText!: (text: RegExp) => Promise<HTMLElement>;
    await act(async () => { const res = render(<WebApp />); container = res.container; findByText = res.findByText; });
    await findByText(/Productos/);

    // verifyId -> false
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify(false) });
    // create -> fail
    gf.fetch.mockResolvedValueOnce({ ok: false, status: 500, text: async () => JSON.stringify({ message: 'boom' }) });

    const idInput = container.querySelector('input[placeholder="id"]') as HTMLInputElement;
    const nameInput = container.querySelector('input[placeholder="name"]') as HTMLInputElement;
    fireEvent.input(idInput, { target: { value: 'new' } });
    fireEvent.input(nameInput, { target: { value: 'n' } });

    const crearBtn = screen.getByText('Crear');
    await act(async () => { fireEvent.click(crearBtn); });

    expect(await screen.findByText(/boom|Error crear/)).toBeInTheDocument();
  });

  test('load error shows message', async () => {
    // initial load fails
    gf.fetch.mockResolvedValueOnce({ ok: false, status: 500, statusText: 'Err', text: async () => JSON.stringify({ message: 'loadfail' }) });
    let findByText!: (text: RegExp) => Promise<HTMLElement>;
    await act(async () => { const res = render(<WebApp />); findByText = res.findByText; });
    expect(await findByText(/loadfail|Err/)).toBeTruthy();
  });

  test('fills all inputs and creates successfully', async () => {
    // initial load empty
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify({ data: [] }) });
    let container!: HTMLElement;
    let findByText!: (text: RegExp) => Promise<HTMLElement>;
    await act(async () => { const res = render(<WebApp />); container = res.container; findByText = res.findByText; });
    await findByText(/Productos/);

    // verifyId -> false
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify(false) });
    // create -> success
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 201, text: async () => JSON.stringify({ data: { id: 't', name: 'n', description: '', logo: '', date_release: '', date_revision: '' } }) });
    // load after create -> returns new item
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify({ data: [{ id: 't', name: 'n', description: 'd', logo: '', date_release: '', date_revision: '' }] }) });

    const idInput = container.querySelector('input[placeholder="id"]') as HTMLInputElement;
    const nameInput = container.querySelector('input[placeholder="name"]') as HTMLInputElement;
    const logoInput = container.querySelector('input[placeholder="logo url"]') as HTMLInputElement;
    const descInput = container.querySelector('textarea[placeholder="description"]') as HTMLTextAreaElement;
    const relInput = container.querySelector('input[placeholder="date_release"]') as HTMLInputElement;
    const revInput = container.querySelector('input[placeholder="date_revision"]') as HTMLInputElement;

    fireEvent.input(idInput, { target: { value: 't' } });
    fireEvent.input(nameInput, { target: { value: 'n' } });
    fireEvent.input(logoInput, { target: { value: 'L' } });
    fireEvent.input(descInput, { target: { value: 'd' } });
    fireEvent.input(relInput, { target: { value: '2025-01-01' } });
    fireEvent.input(revInput, { target: { value: '2026-01-01' } });

    const crearBtn = screen.getByText('Crear');
    await act(async () => { fireEvent.click(crearBtn); });

    await findByText(/Creado/);

    // also click Actualizar to cover button handler
    const actualizar = screen.getByText('Actualizar');
    fireEvent.click(actualizar);
  });
});
