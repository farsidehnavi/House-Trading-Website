const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

const numberFormatter = new Intl.NumberFormat('fa-IR', {
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat('fa-IR', {
  maximumFractionDigits: 2,
});

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatPersianNumber(num: number): string {
  if (!Number.isFinite(num)) return '۰';
  return numberFormatter.format(Math.round(num));
}

export function formatPersianDecimal(num: number): string {
  if (!Number.isFinite(num)) return '۰';
  return decimalFormatter.format(num);
}

/**
 * Formats an amount in Toman into concise human-readable Persian units (میلیارد / میلیون تومان).
 */
export function formatTomanCompact(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '۰ تومان';
  if (amount >= 1_000_000_000) {
    const billions = amount / 1_000_000_000;
    return `${decimalFormatter.format(billions)} میلیارد تومان`;
  }
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `${decimalFormatter.format(millions)} میلیون تومان`;
  }
  return `${numberFormatter.format(Math.round(amount))} تومان`;
}

/**
 * Formats an exact amount in Toman with Persian thousand separators.
 */
export function formatTomanExact(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '۰ تومان';
  return `${numberFormatter.format(Math.round(amount))} تومان`;
}

/**
 * Parses numeric input containing Persian, Arabic, or Western digits.
 */
export function parseNumericInput(raw: string): number {
  const normalized = raw
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[٫,،\s]/g, (ch) => (ch === '٫' ? '.' : ''))
    .replace(/[^\d.]/g, '');

  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}
