/**
 * Formatting helpers for USD currency, percentages, and readable dates.
 */

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const usdWholeFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Format a number as USD with cents (e.g. $1,240.50). */
export function formatUSD(amount) {
  return usdFormatter.format(Number(amount) || 0);
}

/** Format a number as whole-dollar USD when cents are zero or compact display is preferred. */
export function formatUSDCompact(amount) {
  const num = Number(amount) || 0;
  return Number.isInteger(num) ? usdWholeFormatter.format(num) : usdFormatter.format(num);
}

/** Format a ratio (0..100+) as a percentage string with one decimal place. */
export function formatPercent(value) {
  return `${(Number(value) || 0).toFixed(1)}%`;
}

/** Format an ISO date (YYYY-MM-DD) into a short readable date (e.g. Nov 29). */
export function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** Escape HTML special characters for safe template interpolation. */
export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
