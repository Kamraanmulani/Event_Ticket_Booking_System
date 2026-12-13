const LOCALE = 'en-IN';

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const timeFormat = new Intl.DateTimeFormat(LOCALE, {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

export const formatTime = (iso: string) => timeFormat.format(new Date(iso));

export function formatPrice(price: number): string {
  if (price === 0) return 'Free';

  // Paise are shown only when there are some.
  const fractionDigits = Number.isInteger(price) ? 0 : 2;
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(price);
}
