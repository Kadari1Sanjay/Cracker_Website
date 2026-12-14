/**
 * Formats a phone number into a valid WhatsApp click-to-chat URL (https://wa.me/<number>).
 * - Strips all spaces, +, hyphens, parentheses, and non-digit characters.
 * - Ensures full international country code format.
 * - Defaults to India (91) if a 10-digit mobile number is provided without a country code.
 */
export function formatWhatsAppLink(phone?: string, text?: string): string {
  if (!phone) return '';
  const digitsOnly = phone.replace(/[^0-9]/g, '');
  if (!digitsOnly) return '';

  // If exactly 10 digits without country code, prepend India country code 91
  const fullNumber = digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly;

  return text
    ? `https://wa.me/${fullNumber}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${fullNumber}`;
}
