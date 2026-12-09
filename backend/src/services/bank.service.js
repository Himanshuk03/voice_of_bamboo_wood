// const AppError = require('../utils/AppError');
// const repo = require('../repositories/bank.repository');
// const { encrypt, decrypt, hashValue } = require('../utils/encryption');
// const { lookupIfsc } = require('../utils/ifsc');

// const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;

// exports.lookup = async (code) => {
//   const ifsc = String(code).toUpperCase();
//   if (!IFSC_RE.test(ifsc)) throw new AppError('Enter a valid 11-character IFSC code', 400);
//   return lookupIfsc(ifsc);
// };

// exports.list = (sellerId) => repo.list(sellerId);

// exports.add = async (sellerId, body) => {
//   const info = await lookupIfsc(body.ifsc); // bank and branch come from the directory, not the browser
//   const result = await repo.add({
//     sellerId,
//     holderName: body.holder_name,
//     bankName: info.bank_name,
//     branchName: info.branch_name,
//     ifsc: body.ifsc,
//     encrypted: encrypt(body.account_number),
//     last4: body.account_number.slice(-4),
//     hash: hashValue('bank', `${body.ifsc}:${body.account_number}`),
//     isPrimary: body.is_primary,
//   });
//   if (result === 'MAX') {
//     throw new AppError('You can add a maximum of 3 bank accounts. Delete one to add another.', 400);
//   }
//   if (result === 'DUPLICATE') throw new AppError('This bank account is already registered.', 409);
//   return repo.list(sellerId);
// };

// exports.setPrimary = async (sellerId, id) => {
//   if (!(await repo.setPrimary(id, sellerId))) throw new AppError('Bank account not found', 404);
//   return repo.list(sellerId);
// };

// exports.remove = async (sellerId, id) => {
//   if (!(await repo.remove(id, sellerId))) throw new AppError('Bank account not found', 404);
//   return repo.list(sellerId);
// };

// // Admin only: show the full account number, and record that it was shown
// exports.reveal = async (adminId, sellerId, bankId) => {
//   if (!/^\d+$/.test(String(bankId))) throw new AppError('Invalid id', 400);
//   const row = await repo.getForReveal(bankId, sellerId);
//   if (!row) throw new AppError('Bank account not found', 404);
//   await repo.logReveal(adminId, sellerId, bankId);
//   return { account_number: decrypt(row.account_encrypted), holder_name: row.holder_name, ifsc: row.ifsc };
// };



const fs = require('fs');
const path = require('path');
const AppError = require('../utils/AppError');
const repo = require('../repositories/bank.repository');
const { encrypt, decrypt, hashValue } = require('../utils/encryption');
const { lookupIfsc } = require('../utils/ifsc');
const { checkAccountNumber } = require('../utils/accountRules');
const { namesMatch } = require('../utils/nameMatch');
const { CHEQUE_DIR } = require('../middlewares/uploadCheque');

const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const NAME_MISMATCH =
  'The Account Holder Name must match your profile name. If your profile name is wrong, edit your name (allowed one time) and try again.';

const removeFile = (name) => {
  if (name) fs.unlink(path.join(CHEQUE_DIR, path.basename(name)), () => { });
};

const sameBankError = (bankName) =>
  new AppError(
    `You already have a ${bankName} account. Only one account per bank is allowed. Please use a different bank, or edit the existing account.`,
    400
  );

exports.lookup = async (code) => {
  const ifsc = String(code).toUpperCase();
  if (!IFSC_RE.test(ifsc)) throw new AppError('Enter a valid 11-character IFSC code', 400);
  return lookupIfsc(ifsc);
};

exports.list = async (sellerId) => ({ banks: await repo.list(sellerId) });

exports.add = async (sellerId, sellerName, body, file) => {
  if (!file) throw new AppError('Please upload the cancelled cheque image', 400);
  if (!namesMatch(sellerName, body.holder_name)) throw new AppError(NAME_MISMATCH, 400);
  checkAccountNumber(body.ifsc, body.account_number);

  const same = await repo.findSameBank(sellerId, body.ifsc.slice(0, 4), null);
  if (same) throw sameBankError(same.bank_name);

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
    chequeFile: file.filename,
  });
  if (result.status === 'MAX') throw new AppError('You can add a maximum of 3 bank accounts.', 400);
  if (result.status === 'DUPLICATE') throw new AppError('This bank account is already registered.', 409);
  if (result.status === 'SAME_BANK') throw sameBankError(info.bank_name);
  return { banks: await repo.list(sellerId), id: result.id };
};

exports.update = async (sellerId, sellerName, id, body, file) => {
  if (!/^\d+$/.test(String(id))) throw new AppError('Invalid id', 400);
  const current = await repo.getFull(id, sellerId);
  if (!current) throw new AppError('Bank account not found', 404);
  if (!current.cheque_file && !file) throw new AppError('Please upload the cancelled cheque image', 400);
  if (!namesMatch(sellerName, body.holder_name)) throw new AppError(NAME_MISMATCH, 400);

  // No new number typed = keep the saved one (still checked against the possibly new IFSC)
  const number = body.account_number || decrypt(current.account_encrypted);
  checkAccountNumber(body.ifsc, number);

  const same = await repo.findSameBank(sellerId, body.ifsc.slice(0, 4), id);
  if (same) throw sameBankError(same.bank_name);

  const info = await lookupIfsc(body.ifsc);
  const result = await repo.update(id, sellerId, {
    holderName: body.holder_name,
    bankName: info.bank_name,
    branchName: info.branch_name,
    ifsc: body.ifsc,
    encrypted: encrypt(number),
    last4: number.slice(-4),
    hash: hashValue('bank', `${body.ifsc}:${number}`),
    chequeFile: file ? file.filename : null,
  });
  if (result.status === 'NOT_FOUND') throw new AppError('Bank account not found', 404);
  if (result.status === 'DUPLICATE') throw new AppError('This bank account is already registered.', 409);
  if (result.status === 'SAME_BANK') throw sameBankError(info.bank_name);
  removeFile(result.oldFile);
  return { banks: await repo.list(sellerId) };
};

exports.setPrimary = async (sellerId, id) => {
  if (!(await repo.setPrimary(id, sellerId))) throw new AppError('Bank account not found', 404);
  return { banks: await repo.list(sellerId) };
};

exports.remove = async (sellerId, id) => {
  const result = await repo.remove(id, sellerId);
  if (result.status === 'LAST') {
    throw new AppError('At least one bank account must remain for receiving payments. Edit it instead.', 400);
  }
  if (result.status === 'NOT_FOUND') throw new AppError('Bank account not found', 404);
  removeFile(result.oldFile);
  return { banks: await repo.list(sellerId) };
};

// Full path of a cheque image (seller: own account, admin: any seller)
exports.chequePath = async (sellerId, bankId) => {
  if (!/^\d+$/.test(String(bankId))) throw new AppError('Invalid id', 400);
  const file = await repo.getChequeFile(bankId, sellerId);
  if (!file) throw new AppError('Cheque image not found', 404);
  return path.join(CHEQUE_DIR, path.basename(file));
};

// Admin only: show the full account number, and record that it was shown
exports.reveal = async (adminId, sellerId, bankId) => {
  if (!/^\d+$/.test(String(bankId))) throw new AppError('Invalid id', 400);
  const row = await repo.getForReveal(bankId, sellerId);
  if (!row) throw new AppError('Bank account not found', 404);
  await repo.logReveal(adminId, sellerId, bankId);
  return { account_number: decrypt(row.account_encrypted), holder_name: row.holder_name, ifsc: row.ifsc };
};