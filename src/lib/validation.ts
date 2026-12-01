// Tiny validation helpers. Each form builds an `errors` object with them:
// an empty object means the form is valid.

export type Errors = Record<string, string>;

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value ?? "");
}

export function isUrl(value: string) {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export function required(form: Record<string, unknown>, fields: string[], errors: Errors = {}) {
  fields.forEach((field) => {
    const value = form[field];
    if (value === undefined || value === null || String(value).trim() === "") {
      errors[field] = "This field is required";
    }
  });
  return errors;
}

export function hasErrors(errors: Errors) {
  return Object.keys(errors).length > 0;
}
