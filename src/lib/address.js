/** Delivery address helpers shared by the checkout UI and the order API. */

export const ADDRESS_FIELDS = ['full_name', 'phone', 'address_line', 'city', 'pincode'];

/** Keep only the digits of an Indian mobile number, dropping a leading 0 / 91. */
export function normalizePhone(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
}

/** Trim every field and normalise the phone number. */
export function normalizeAddress(a = {}) {
  return {
    full_name: String(a.full_name || '').trim().replace(/\s+/g, ' '),
    phone: normalizePhone(a.phone),
    address_line: String(a.address_line || '').trim().replace(/\s+/g, ' '),
    city: String(a.city || '').trim().replace(/\s+/g, ' '),
    pincode: String(a.pincode || '').replace(/\D/g, ''),
  };
}

/** Returns { field: message } for anything missing or malformed; empty object when valid. */
export function validateAddress(a) {
  const n = normalizeAddress(a);
  const e = {};
  if (n.full_name.length < 2) e.full_name = 'Enter the name of the person receiving the delivery.';
  if (!/^[6-9]\d{9}$/.test(n.phone)) e.phone = 'Enter a 10-digit Indian mobile number.';
  if (n.address_line.length < 8) e.address_line = 'Add house / flat, street and area so the courier can find you.';
  if (n.city.length < 2) e.city = 'Enter your city.';
  if (!/^[1-9]\d{5}$/.test(n.pincode)) e.pincode = 'Enter a 6-digit PIN code.';
  return e;
}

export function isCompleteAddress(a) {
  return Object.keys(validateAddress(a)).length === 0;
}

/** One-line version for tables and banners. */
export function formatAddress(a) {
  if (!a) return '';
  const line = a.line ?? a.address_line;
  return [line, [a.city, a.pincode].filter(Boolean).join(' ')].filter(Boolean).join(', ');
}
