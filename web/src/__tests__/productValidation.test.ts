import { validateId, validateName, validateDescription, validateLogo, validateDates, validateProductForCreate } from '../validators/productValidation';

describe('productValidation', () => {
  test('validateId - required and length', () => {
    expect(validateId('')).toBeTruthy();
    expect(validateId('ab')).toMatch(/entre 3 y 10/);
    expect(validateId('a'.repeat(11))).toMatch(/entre 3 y 10/);
    expect(validateId('prod01')).toBeNull();
  });

  test('validateName - required and length', () => {
    expect(validateName('')).toBeTruthy();
    expect(validateName('abcd')).toMatch(/entre 5 y 100/);
    expect(validateName('a'.repeat(101))).toMatch(/entre 5 y 100/);
    expect(validateName('Nombre valido')).toBeNull();
  });

  test('validateDescription - required and length', () => {
    expect(validateDescription('')).toBeTruthy();
    expect(validateDescription('short')).toMatch(/entre 10 y 200/);
    expect(validateDescription('a'.repeat(201))).toMatch(/entre 10 y 200/);
    expect(validateDescription('Descripción suficientemente larga')).toBeNull();
  });

  test('validateLogo - required', () => {
    expect(validateLogo('')).toBeTruthy();
    expect(validateLogo('http://example.com/logo.png')).toBeNull();
  });

  test('validateDates - release >= today and revision exactly +1 year', () => {
    const today = new Date();
    const todayStr = today.toISOString().slice(0,10);

    const past = new Date(today);
    past.setDate(past.getDate() - 1);
    const pastStr = past.toISOString().slice(0,10);

    const rev = new Date(today);
    rev.setFullYear(rev.getFullYear() + 1);
    const revStr = rev.toISOString().slice(0,10);

    // missing both
    let errs = validateDates('', '');
    expect(errs.date_release).toBeTruthy();
    expect(errs.date_revision).toBeTruthy();

    // release in past
    errs = validateDates(pastStr, revStr);
    expect(errs.date_release).toMatch(/debe ser hoy o posterior/);

    // revision not matching +1 year
    const wrongRev = new Date(today);
    wrongRev.setFullYear(wrongRev.getFullYear() + 2);
    const wrongRevStr = wrongRev.toISOString().slice(0,10);
    errs = validateDates(todayStr, wrongRevStr);
    expect(errs.date_revision).toMatch(/exactamente 1 año/);

    // correct
    errs = validateDates(todayStr, revStr);
    expect(errs.date_release).toBeUndefined();
    expect(errs.date_revision).toBeUndefined();
  });

  test('validateProductForCreate - aggregates errors', () => {
    const p = { id: '', name: '', description: '', logo: '', date_release: '', date_revision: '' };
    const vals = validateProductForCreate(p as any);
    expect(Object.keys(vals).length).toBeGreaterThanOrEqual(5);
  });
});
