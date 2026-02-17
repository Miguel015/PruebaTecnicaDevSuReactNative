export type ValidationErrors = Partial<Record<string, string>>;

export function validateId(id: string): string | null {
  if (!id) return 'ID es requerido';
  if (id.length < 3 || id.length > 10) return 'ID debe tener entre 3 y 10 caracteres';
  return null;
}

export function validateName(name: string): string | null {
  if (!name) return 'Name es requerido';
  if (name.length < 5 || name.length > 100) return 'Name debe tener entre 5 y 100 caracteres';
  return null;
}

export function validateDescription(description: string): string | null {
  if (!description) return 'Description es requerido';
  if (description.length < 10 || description.length > 200) return 'Description debe tener entre 10 y 200 caracteres';
  return null;
}

export function validateLogo(logo: string): string | null {
  if (!logo) return 'Logo es requerido';
  return null;
}

export function validateDates(date_release: string, date_revision: string): ValidationErrors {
  const errors: ValidationErrors = {};
  const today = new Date();
  const todayStr = today.toISOString().slice(0,10);
  const release = date_release ? date_release : null;
  const revision = date_revision ? date_revision : null;
  if (!date_release) errors['date_release'] = 'Fecha liberación es requerida';
  else if (release && release < todayStr) errors['date_release'] = 'Fecha liberación debe ser hoy o posterior';
  if (!date_revision) errors['date_revision'] = 'Fecha revisión es requerida';
  else if (release && revision) {
    const rel = new Date(release);
    const expected = new Date(rel);
    expected.setFullYear(expected.getFullYear() + 1);
    const expectedStr = expected.toISOString().slice(0,10);
    if (revision !== expectedStr) {
      errors['date_revision'] = 'Fecha revisión debe ser exactamente 1 año después de fecha liberación';
    }
  }
  return errors;
}

export function validateProductForCreate(p: { id: string; name: string; description: string; logo: string; date_release: string; date_revision: string; }) {
  const errs: ValidationErrors = {};
  const idErr = validateId(p.id);
  if (idErr) errs.id = idErr;
  const nameErr = validateName(p.name);
  if (nameErr) errs.name = nameErr;
  const descErr = validateDescription(p.description);
  if (descErr) errs.description = descErr;
  const logoErr = validateLogo(p.logo);
  if (logoErr) errs.logo = logoErr;
  const dateErrs = validateDates(p.date_release, p.date_revision);
  return { ...errs, ...dateErrs };
}
