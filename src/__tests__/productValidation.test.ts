import { validateId, validateName, validateDescription, validateLogo, validateDates, validateProductForCreate } from '../features/products/validators/productValidation';

describe('product validators', () => {
  test('validateId rules', () => {
    expect(validateId('')).toBeTruthy();
    expect(validateId('ab')).toBeTruthy();
    expect(validateId('abc')).toBeNull();
    expect(validateId('a'.repeat(11))).toBeTruthy();
  });

  test('validateName rules', () => {
    expect(validateName('')).toBeTruthy();
    expect(validateName('abcd')).toBeTruthy();
    expect(validateName('abcde')).toBeNull();
  });

  test('validateDescription rules', () => {
    expect(validateDescription('')).toBeTruthy();
    expect(validateDescription('short')).toBeTruthy();
    expect(validateDescription('long enough description')).toBeNull();
  });

  test('validateLogo', () => {
    expect(validateLogo('')).toBeTruthy();
    expect(validateLogo('http://img')).toBeNull();
  });

  test('validateDates various cases', () => {
    const today = new Date();
    const todayStr = today.toISOString().slice(0,10);
    const nextYear = new Date(today);
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    const nextYearStr = nextYear.toISOString().slice(0,10);

    // missing both
    expect(validateDates('', '')).toHaveProperty('date_release');
    // release in past
    const past = '2000-01-01';
    const res1 = validateDates(past, nextYearStr);
    expect(res1).toHaveProperty('date_release');

    // wrong revision
    const res2 = validateDates(todayStr, '2001-01-01');
    expect(res2).toHaveProperty('date_revision');

    // correct pair
    const res3 = validateDates(todayStr, nextYearStr);
    expect(res3).toEqual({});
  });

  test('validateProductForCreate aggregates errors', () => {
    const p = { id: '', name: '', description: '', logo: '', date_release: '', date_revision: '' };
    const errs = validateProductForCreate(p);
    expect(Object.keys(errs).length).toBeGreaterThan(0);
  });
});
