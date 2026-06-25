const crypto = require('crypto');

/**
 * Generates a human-readable, hard-to-guess certificate code like
 * "DM-2026-7F3K9Q". Used for public certificate verification so anyone
 * can confirm a certificate is genuine without needing an account.
 */
function generateCertificateCode() {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
  return `DM-${year}-${random}`;
}

module.exports = { generateCertificateCode };
