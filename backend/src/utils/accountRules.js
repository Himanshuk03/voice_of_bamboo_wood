const AppError = require('./AppError');

// Usual account-number lengths for major banks (first 4 letters of the IFSC = the bank).
// These are commonly published formats. Special account types can differ.
// If a real account is rejected, add its length here.
const RULES = {
  SBIN: { bank: 'State Bank of India', lengths: [11] },
  HDFC: { bank: 'HDFC Bank', lengths: [12, 14] },
  ICIC: { bank: 'ICICI Bank', lengths: [12] },
  UTIB: { bank: 'Axis Bank', lengths: [15] },
  KKBK: { bank: 'Kotak Mahindra Bank', lengths: [10, 14] },
  PUNB: { bank: 'Punjab National Bank', lengths: [16] },
  BARB: { bank: 'Bank of Baroda', lengths: [14] },
  CNRB: { bank: 'Canara Bank', lengths: [13] },
  UBIN: { bank: 'Union Bank of India', lengths: [15] },
};

exports.checkAccountNumber = (ifsc, number) => {
  if (!/^\d{9,18}$/.test(number)) throw new AppError('Account number must be 9 to 18 digits', 400);
  if (/^(\d)\1+$/.test(number) || '0123456789'.includes(number) || '9876543210'.includes(number)) {
    throw new AppError('This account number does not look valid. Please check it.', 400);
  }
  const rule = RULES[String(ifsc).slice(0, 4).toUpperCase()];
  if (rule && !rule.lengths.includes(number.length)) {
    throw new AppError(
      `This account number does not match ${rule.bank}. ${rule.bank} account numbers usually have ${rule.lengths.join(' or ')} digits.`,
      400
    );
  }
};