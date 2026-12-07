const AppError = require('../utils/AppError');
const repo = require('../repositories/bank.repository');
const { encrypt, decrypt, hashValue } = require('../utils/encryption');
const { lookupIfsc } = require('../utils/ifsc');

const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;

exports.lookup = async (code) => {
  const ifsc = String(code).toUpperCase();
  if (!IFSC_RE.test(ifsc)) throw new AppError('Enter a valid 11-character IFSC code', 400);
  return lookupIfsc(ifsc);
};

exports.list = (sellerId) => repo.list(sellerId);

exports.add = async (sellerId, body) => {
  const info = await lookupIfsc(body.ifsc); // bank and branch come from the directory, not the browser
  const result = await repo.add({
    sellerId,
    holderName: body.holder_name,
    bankName: info.bank_name,
    branchName: info.branch_name,
    ifsc: body.ifsc,
    encrypted: encrypt(body.account_number),
    last4: body.account_number.slice(-4),
    hash: hashValue('bank', `${body.ifsc}:${body.account_number}`),
    isPrimary: body.is_primary,
  });
  if (result === 'MAX') {
    throw new AppError('You can add a maximum of 3 bank accounts. Delete one to add another.', 400);
  }
  if (result === 'DUPLICATE') throw new AppError('This bank account is already registered.', 409);
  return repo.list(sellerId);
};

exports.setPrimary = async (sellerId, id) => {
  if (!(await repo.setPrimary(id, sellerId))) throw new AppError('Bank account not found', 404);
  return repo.list(sellerId);
};

exports.remove = async (sellerId, id) => {
  if (!(await repo.remove(id, sellerId))) throw new AppError('Bank account not found', 404);
  return repo.list(sellerId);
};

// Admin only: show the full account number, and record that it was shown
exports.reveal = async (adminId, sellerId, bankId) => {
  if (!/^\d+$/.test(String(bankId))) throw new AppError('Invalid id', 400);
  const row = await repo.getForReveal(bankId, sellerId);
  if (!row) throw new AppError('Bank account not found', 404);
  await repo.logReveal(adminId, sellerId, bankId);
  return { account_number: decrypt(row.account_encrypted), holder_name: row.holder_name, ifsc: row.ifsc };
};