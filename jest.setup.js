// Suppress React act() warnings in tests that are difficult to avoid
const origError = console.error;
console.error = (...args) => {
  try {
    const first = args[0] && String(args[0]);
    if (first && first.indexOf('not wrapped in act') !== -1) return;
  } catch (e) {
    // ignore
  }
  try {
    return origError.apply(console, args);
  } catch (err) {
    // If logging itself fails, swallow to avoid breaking tests
    return undefined;
  }
};
