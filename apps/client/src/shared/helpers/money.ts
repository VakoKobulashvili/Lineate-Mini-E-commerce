export function toMinorUnits(amount: number) {
  return Math.round(amount * 100);
}

export function fromMinorUnits(minorUnits: number) {
  return minorUnits / 100;
}

export function formatPrice(amount: number) {
  return `$${fromMinorUnits(toMinorUnits(amount)).toFixed(2)}`;
}
