/**
 * Formats numbers into clean Indian Rupee strings (e.g., Rs.25,400 or ₹25,400).
 */
export const formatCurrency = (value, { compact = false, symbol = '₹' } = {}) => {
  const num = Number(value) || 0;
  const isNegative = num < 0;
  const abs = Math.abs(num);

  if (compact && abs >= 100000) {
    return `${isNegative ? '-' : ''}${symbol}${(abs / 100000).toFixed(1)}L`;
  }
  if (compact && abs >= 1000) {
    return `${isNegative ? '-' : ''}${symbol}${(abs / 1000).toFixed(abs % 1000 === 0 ? 0 : 1)}k`;
  }

  return `${isNegative ? '-' : ''}${symbol}${Math.round(abs).toLocaleString('en-IN')}`;
};

export const formatDate = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const toDateInputValue = (isoString) => {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toISOString().split('T')[0];
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().split('T')[0];
};
