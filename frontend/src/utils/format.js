export const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export const fmtDateTime = (d) =>
  new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

// Database value -> label shown on screen
export const STATUS_LABEL = { PENDING: 'PENDING', APPROVED: 'PASS', BLOCKED: 'HOLD' };
export const STATUS_CLASS = { PENDING: 'badge-orange', APPROVED: 'badge-green', BLOCKED: 'badge-red' };