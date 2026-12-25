export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getDiscountPercent(price: number, mrp: number): number {
  if (mrp <= price || mrp <= 0) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function getStarLabel(rating: number): string {
  return `${rating.toFixed(1)} out of 5 stars`;
}

export function generateOrderId(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `AB-${new Date().getFullYear()}-${num}`;
}
