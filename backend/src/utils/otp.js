function generate4DigitOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function isValid4DigitOtp(value) {
  return typeof value === 'string' && /^\d{4}$/.test(value);
}

module.exports = { generate4DigitOtp, isValid4DigitOtp };

