export const PHONE_ERROR_MESSAGE = 'Enter 7–15 digits; optional leading +, spaces, hyphens, or parentheses are allowed.';
export const PINCODE_ERROR_MESSAGE = 'Enter a valid 6-digit numeric pincode.';

export const sanitizePhoneInput = (value) => {
  const raw = String(value ?? '');
  const hasLeadingPlus = raw.trimStart().startsWith('+');
  let cleaned = raw.replace(/[^\d\s()-]/g, '');

  // Limit total digits to 15
  let digitCount = 0;
  let limited = '';
  for (const ch of cleaned) {
    if (/\d/.test(ch)) {
      if (digitCount >= 15) continue;
      digitCount += 1;
    }
    limited += ch;
  }

  return (hasLeadingPlus ? '+' : '') + limited;
};

export const sanitizeIntegerInput = (value, maxLength = 10) =>
  String(value ?? '').replace(/\D/g, '').slice(0, maxLength);

export const blockInvalidNumberKeys = (event) => {
  if (['e', 'E', '+', '-'].includes(event.key)) {
    event.preventDefault();
  }
};

export const isValidOptionalPhone = (value) => {
  const phone = String(value ?? '').trim();
  if (!phone) return true;

  const digits = phone.match(/\d/g)?.length ?? 0;
  return /^\+?[0-9][0-9().\s-]*$/.test(phone) && digits >= 7 && digits <= 15;
};

export const isValidOptionalPincode = (value) => {
  const pincode = String(value ?? '').trim();
  if (!pincode) return true;

  return /^\d{6}$/.test(pincode);
};
