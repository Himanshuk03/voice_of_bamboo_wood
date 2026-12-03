// const AppError = require('../utils/AppError');
// const { generateOtp, hashOtp, isMatch } = require('../utils/otp');
// const { signToken } = require('../utils/jwt');
// const repo = require('../repositories/auth.repository');

// const OTP_VALID_MINUTES = 5;
// const RESEND_WAIT_SECONDS = 30;
// const MAX_ATTEMPTS = 5;

// const MOBILE_TAKEN = 'This number is already taken by another user. Please try with a different number.';
// const EMAIL_TAKEN = 'This email is already taken by another user. Please try with a different email-id.';
// const NO_ACCOUNT = 'No account found with this mobile number. Please register first.';

// // One mobile number = one role. Admin may use either tab.
// const checkRole = (user, accountType) => {
//   if (!user || user.role === 'ADMIN') return;
//   if (user.role !== accountType) {
//     const label = user.role === 'SELLER' ? 'Seller' : 'Candidate';
//     throw new AppError(
//       `This mobile number is registered as a ${label}. Please use the ${label} tab to login.`,
//       400
//     );
//   }
// };

// // Safety net if two people register at the same moment (database unique rule)
// const mapDbError = (err) => {
//   if (err.code === '23505') {
//     return new AppError(String(err.constraint).includes('email') ? EMAIL_TAKEN : MOBILE_TAKEN, 409);
//   }
//   return err;
// };

// exports.sendOtp = async (mobile, accountType, purpose, email) => {
//   const user = await repo.findUserByMobile(mobile);

//   if (purpose === 'REGISTER') {
//     if (user) throw new AppError(MOBILE_TAKEN, 409);
//     if (email && (await repo.findUserByEmail(email))) throw new AppError(EMAIL_TAKEN, 409);
//   } else {
//     if (!user) throw new AppError(NO_ACCOUNT, 404);
//     checkRole(user, accountType);
//   }

//   const last = await repo.getLastOtpTime(mobile);
//   if (last && Date.now() - new Date(last).getTime() < RESEND_WAIT_SECONDS * 1000) {
//     throw new AppError(`Please wait ${RESEND_WAIT_SECONDS} seconds before requesting a new OTP`, 429);
//   }

//   const otp = generateOtp();
//   const expiresAt = new Date(Date.now() + OTP_VALID_MINUTES * 60 * 1000);
//   await repo.saveOtp(mobile, hashOtp(mobile, otp), expiresAt);

//   // TODO: replace with a real SMS provider before going live
//   if (process.env.NODE_ENV !== 'production') {
//     console.log(`\n>>> OTP for ${mobile}: ${otp}\n`);
//   }

//   return { isNewUser: purpose === 'REGISTER' };
// };

// exports.verifyOtp = async ({
//   mobile, otp, account_type, purpose, name, address, class_type, shop_name, email,
// }) => {
//   const record = await repo.getLatestOtp(mobile);
//   if (!record || new Date(record.expires_at) < new Date()) {
//     throw new AppError('OTP expired or not found. Please request a new OTP.', 400);
//   }
//   if (record.attempts >= MAX_ATTEMPTS) {
//     throw new AppError('Too many wrong attempts. Please request a new OTP.', 429);
//   }
//   if (!isMatch(record.otp_hash, hashOtp(mobile, otp))) {
//     await repo.incrementAttempts(record.id);
//     throw new AppError('Invalid OTP', 400);
//   }

//   let user = await repo.findUserByMobile(mobile);

//   if (purpose === 'REGISTER') {
//     if (user) throw new AppError(MOBILE_TAKEN, 409);
//     if (email && (await repo.findUserByEmail(email))) throw new AppError(EMAIL_TAKEN, 409);
//     if (!name) throw new AppError('Name is required for registration', 400);

//     try {
//       if (account_type === 'SELLER') {
//         if (!shop_name) throw new AppError('Shop / Brand name is required for sellers', 400);
//         user = await repo.createSeller({ name, mobile, email, address: null, shop_name });
//       } else {
//         user = await repo.createCandidate({ name, mobile, email, address, class_type });
//       }
//     } catch (err) {
//       throw mapDbError(err);
//     }
//   } else {
//     if (!user) throw new AppError(NO_ACCOUNT, 404);
//     checkRole(user, account_type);
//   }

//   if (!user.is_active) throw new AppError('Your account is blocked. Contact support.', 403);

//   await repo.markOtpUsed(record.id);

//   const token = signToken({ id: user.id, role: user.role });
//   return { user, token };
// };




const AppError = require('../utils/AppError');
const { generateOtp, hashOtp, isMatch } = require('../utils/otp');
const { signToken } = require('../utils/jwt');
const repo = require('../repositories/auth.repository');

const OTP_VALID_MINUTES = 5;
const RESEND_WAIT_SECONDS = 30;
const MAX_ATTEMPTS = 5;

const MOBILE_TAKEN = 'This number is already taken by another user. Please try with a different number.';
const EMAIL_TAKEN = 'This email is already taken by another user. Please try with a different email-id.';
const NO_ACCOUNT = 'No account found with this mobile number. Please register first.';

// One mobile number = one role. Each login option accepts only its own role.
const checkRole = (user, accountType) => {
  if (!user || user.role === accountType) return;
  if (accountType === 'ADMIN') {
    throw new AppError('This mobile number does not have admin access.', 403);
  }
  if (user.role === 'ADMIN') throw new AppError(NO_ACCOUNT, 404);
  const label = user.role === 'SELLER' ? 'Seller' : 'Candidate';
  throw new AppError(
    `This mobile number is registered as a ${label}. Please use the ${label} tab to login.`,
    400
  );
};

const noAdminRegister = (accountType, purpose) => {
  if (accountType === 'ADMIN' && purpose === 'REGISTER') {
    throw new AppError('Admin accounts cannot be registered here.', 403);
  }
};

const mapDbError = (err) => {
  if (err.code === '23505') {
    return new AppError(String(err.constraint).includes('email') ? EMAIL_TAKEN : MOBILE_TAKEN, 409);
  }
  return err;
};

exports.sendOtp = async (mobile, accountType, purpose, email) => {
  noAdminRegister(accountType, purpose);
  const user = await repo.findUserByMobile(mobile);

  if (purpose === 'REGISTER') {
    if (user) throw new AppError(MOBILE_TAKEN, 409);
    if (email && (await repo.findUserByEmail(email))) throw new AppError(EMAIL_TAKEN, 409);
  } else {
    if (!user) throw new AppError(accountType === 'ADMIN' ? 'This mobile number does not have admin access.' : NO_ACCOUNT, 404);
    checkRole(user, accountType);
  }

  const last = await repo.getLastOtpTime(mobile);
  if (last && Date.now() - new Date(last).getTime() < RESEND_WAIT_SECONDS * 1000) {
    throw new AppError(`Please wait ${RESEND_WAIT_SECONDS} seconds before requesting a new OTP`, 429);
  }

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + OTP_VALID_MINUTES * 60 * 1000);
  await repo.saveOtp(mobile, hashOtp(mobile, otp), expiresAt);

  // TODO: replace with a real SMS provider before going live
  if (process.env.NODE_ENV !== 'production') {
    console.log(`\n>>> OTP for ${mobile}: ${otp}\n`);
  }

  return { isNewUser: purpose === 'REGISTER' };
};

exports.verifyOtp = async ({
  mobile, otp, account_type, purpose, name, address, class_type, shop_name, email,
}) => {
  noAdminRegister(account_type, purpose);

  const record = await repo.getLatestOtp(mobile);
  if (!record || new Date(record.expires_at) < new Date()) {
    throw new AppError('OTP expired or not found. Please request a new OTP.', 400);
  }
  if (record.attempts >= MAX_ATTEMPTS) {
    throw new AppError('Too many wrong attempts. Please request a new OTP.', 429);
  }
  if (!isMatch(record.otp_hash, hashOtp(mobile, otp))) {
    await repo.incrementAttempts(record.id);
    throw new AppError('Invalid OTP', 400);
  }

  let user = await repo.findUserByMobile(mobile);

  if (purpose === 'REGISTER') {
    if (user) throw new AppError(MOBILE_TAKEN, 409);
    if (email && (await repo.findUserByEmail(email))) throw new AppError(EMAIL_TAKEN, 409);
    if (!name) throw new AppError('Name is required for registration', 400);

    try {
      if (account_type === 'SELLER') {
        if (!shop_name) throw new AppError('Shop / Brand name is required for sellers', 400);
        user = await repo.createSeller({ name, mobile, email, address: null, shop_name });
      } else {
        user = await repo.createCandidate({ name, mobile, email, address, class_type });
      }
    } catch (err) {
      throw mapDbError(err);
    }
  } else {
    if (!user) throw new AppError(account_type === 'ADMIN' ? 'This mobile number does not have admin access.' : NO_ACCOUNT, 404);
    checkRole(user, account_type);
  }

  // Sellers may log in while PENDING/HOLD (approval is checked separately). Others must be active.
  if (!user.is_active && user.role !== 'SELLER') {
    throw new AppError('Your account is blocked. Contact support.', 403);
  }

  await repo.markOtpUsed(record.id);

  const token = signToken({ id: user.id, role: user.role });
  return { user, token };
};