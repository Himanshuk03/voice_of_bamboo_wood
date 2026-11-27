// const AppError = require('../utils/AppError');
// const { generateOtp, hashOtp, isMatch } = require('../utils/otp');
// const { signToken } = require('../utils/jwt');
// const repo = require('../repositories/auth.repository');

// const OTP_VALID_MINUTES = 5;
// const RESEND_WAIT_SECONDS = 30;
// const MAX_ATTEMPTS = 5;

// exports.sendOtp = async (mobile) => {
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

//   const user = await repo.findUserByMobile(mobile);
//   return { isNewUser: !user };
// };

// exports.verifyOtp = async ({ mobile, otp, name, address, class_type }) => {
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
//   if (!user) {
//     if (!name) throw new AppError('Name is required for new registration', 400);
//     user = await repo.createCandidate({ name, mobile, address, class_type });
//   }
//   if (!user.is_active) throw new AppError('Your account is blocked. Contact support.', 403);

//   await repo.markOtpUsed(record.id);
//   const token = signToken({ id: user.id, role: user.role });
//   return { user, token };
// };



// const AppError = require('../utils/AppError');
// const { generateOtp, hashOtp, isMatch } = require('../utils/otp');
// const { signToken } = require('../utils/jwt');
// const { sendOtpEmail } = require('../utils/mailer');
// const repo = require('../repositories/auth.repository');

// const OTP_VALID_MINUTES = 5;
// const RESEND_WAIT_SECONDS = 30;
// const MAX_ATTEMPTS = 5;

// exports.sendOtp = async ({ mobile, email } = {}) => {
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

//   const cleanEmail = email?.trim() ? email.trim().toLowerCase() : null;
//   if (cleanEmail) {
//     await sendOtpEmail({ to: cleanEmail, otp });
//   }

//   const user = await repo.findUserByMobile(mobile);
//   return { isNewUser: !user };
// };

// exports.verifyOtp = async ({ mobile, otp, name, email, address, class_type } = {}) => {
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

//   const cleanEmail = email?.trim() ? email.trim().toLowerCase() : null;
//   let user = await repo.findUserByMobile(mobile);

//   if (!user) {
//     if (!name || name.trim().length < 2) {
//       throw new AppError('Name is required for new registration', 400);
//     }
//     try {
//       user = await repo.createCandidate({
//         name: name.trim(),
//         mobile,
//         email: cleanEmail,
//         address,
//         class_type,
//       });
//     } catch (err) {
//       if (err.code === '23505' && err.constraint?.includes('email')) {
//         throw new AppError('This email is already registered with another account', 409);
//       }
//       throw err;
//     }
//   } else if (cleanEmail && !user.email && typeof repo.updateUserEmail === 'function') {
//     try {
//       user = await repo.updateUserEmail(user.id, cleanEmail);
//     } catch (err) {
//       if (err.code === '23505' && err.constraint?.includes('email')) {
//         throw new AppError('This email is already registered with another account', 409);
//       }
//       throw err;
//     }
//   }

//   if (!user.is_active) throw new AppError('Your account is blocked. Contact support.', 403);

//   await repo.markOtpUsed(record.id);
//   const token = signToken({ id: user.id, role: user.role });
//   return { user, token };
// };



const AppError = require('../utils/AppError');
const { generateOtp, hashOtp, isMatch } = require('../utils/otp');
const { signToken } = require('../utils/jwt');
const { sendOtpEmail } = require('../utils/mailer');
const repo = require('../repositories/auth.repository');

const OTP_VALID_MINUTES = 5;
const RESEND_WAIT_SECONDS = 30;
const MAX_ATTEMPTS = 5;

exports.sendOtp = async ({ mobile, email } = {}) => {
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

  const cleanEmail = email?.trim() ? email.trim().toLowerCase() : null;
  if (cleanEmail) {
    await sendOtpEmail({ to: cleanEmail, otp });
  }

  const user = await repo.findUserByMobile(mobile);
  return { isNewUser: !user };
};

exports.verifyOtp = async ({ mobile, otp, name, email, address, class_type } = {}) => {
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

  const cleanEmail = email?.trim() ? email.trim().toLowerCase() : null;
  let user = await repo.findUserByMobile(mobile);

  if (!user) {
    if (!name || name.trim().length < 2) {
      throw new AppError('Name is required for new registration', 400);
    }
    try {
      user = await repo.createCandidate({
        name: name.trim(),
        mobile,
        email: cleanEmail,
        address,
        class_type,
      });
    } catch (err) {
      if (err.code === '23505' && err.constraint?.includes('email')) {
        throw new AppError('This email is already registered with another account', 409);
      }
      throw err;
    }
  } else if (cleanEmail && !user.email) {
    try {
      user = await repo.updateEmailIfEmpty(user.id, cleanEmail);
    } catch (err) {
      if (err.code === '23505' && err.constraint?.includes('email')) {
        throw new AppError('This email is already registered with another account', 409);
      }
      throw err;
    }
  }

  if (!user.is_active) throw new AppError('Your account is blocked. Contact support.', 403);

  await repo.markOtpUsed(record.id);
  const token = signToken({ id: user.id, role: user.role });
  return { user, token };
};