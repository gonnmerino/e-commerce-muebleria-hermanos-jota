const toCents = (amount) => Math.round(amount * 100);

const sumAmounts = (lines) =>
  lines.reduce((sum, { precio, cantidad }) => sum + toCents(precio) * cantidad, 0) / 100;

module.exports = { toCents, sumAmounts };
