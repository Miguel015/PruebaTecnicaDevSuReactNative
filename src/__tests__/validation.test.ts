import { validateId, validateName, validateDescription, validateLogo, validateDates } from '../features/products/validators/productValidation';

describe('validation', () => {
  test('validateId', () => {
    expect(validateId('')).toBeTruthy();
    expect(validateId('ab')).toBeTruthy();
    expect(validateId('abc')).toBeNull();
    expect(validateId('abcdefghijk')).toBeTruthy();
  });

  test('validateName', () => {
    expect(validateName('')).toBeTruthy();
    expect(validateName('abcd')).toBeTruthy();
    expect(validateName('valid name')).toBeNull();
  });

  test('validateDescription', () => {
    expect(validateDescription('short')).toBeTruthy();
    expect(validateDescription('this is long enough')).toBeNull();
  });

  test('validateLogo', () => {
    expect(validateLogo('')).toBeTruthy();
    expect(validateLogo('http://x')).toBeNull();
  });

  test('validateDates', () => {
    const today = new Date();
    const release = today.toISOString().slice(0,10);
    const rev = new Date(today);
    rev.setFullYear(rev.getFullYear()+1);
    const revision = rev.toISOString().slice(0,10);
    const errs = validateDates(release, revision);
    expect(errs.date_release).toBeUndefined();
    expect(errs.date_revision).toBeUndefined();
  });
});
