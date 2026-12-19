const crypto = require('crypto');
const AppError = require('../utils/AppError');
const { generateOtp, isMatch } = require('../utils/otp');
const { sendMail } = require('../utils/mailer');
const { isValidLocation } = require('../utils/locations');
const repo = require('../repositories/candidate.repository');

const VALID_MINUTES = 10;
const RESEND_SECONDS = 30;
const MAX_ATTEMPTS = 5;
const EMAIL_TAKEN = 'This email is already taken by another user. Please try with a different email-id.';

const hashCode = (userId, email, code) =>
    crypto.createHmac('sha256', process.env.JWT_SECRET).update(`email:${userId}:${email.toLowerCase()}:${code}`).digest('hex');

exports.getProfile = async (userId) => {
    const p = await repo.getProfile(userId);
    if (!p) throw new AppError('Profile not found', 404);
    return p;
};

exports.saveProfile = async (userId, b) => {
    if (!isValidLocation(b.addr_state, b.addr_city)) {
        throw new AppError('Please select a valid state and city.', 400);
    }
    const full = [b.addr_line1, b.addr_line2, b.addr_city, b.addr_state, b.addr_pincode].filter(Boolean).join(', ');
    await repo.saveProfile(userId, {
        name: b.name, class_type: b.class_type,
        line1: b.addr_line1, line2: b.addr_line2, city: b.addr_city, state: b.addr_state, pincode: b.addr_pincode, full,
    });
    return exports.getProfile(userId);
};

exports.sendEmailCode = async (userId, email) => {
    const profile = await exports.getProfile(userId);
    if (profile.email && profile.email.toLowerCase() === email && profile.email_verified) {
        throw new AppError('This email is already verified on your account.', 400);
    }
    if (await repo.emailOwnedByOther(email, userId)) throw new AppError(EMAIL_TAKEN, 409);

    const last = await repo.lastCodeTime(userId);
    if (last && Date.now() - new Date(last).getTime() < RESEND_SECONDS * 1000) {
        throw new AppError(`Please wait ${RESEND_SECONDS} seconds before requesting a new code.`, 429);
    }

    const code = generateOtp();
    await repo.saveCode(userId, email, hashCode(userId, email, code), new Date(Date.now() + VALID_MINUTES * 60 * 1000));

    await sendMail({
        to: email,
        subject: 'Your Voice of Bamboo Wood email verification code',
        text: `Namaskaar ${profile.name},\n\nYour verification code is ${code}. It is valid for ${VALID_MINUTES} minutes.\nIf you did not ask for this, please ignore this email.\n\nVoice of Bamboo Wood`,
        html: `<p>Namaskaar ${profile.name.replace(/[<>&]/g, '')},</p><p>Your verification code is <b style="font-size:20px">${code}</b>.<br>It is valid for ${VALID_MINUTES} minutes.</p><p>If you did not ask for this, please ignore this email.</p><p>Voice of Bamboo Wood</p>`,
    });
    return { sent_to: email };
};

exports.verifyEmailCode = async (userId, code) => {
    const rec = await repo.getActiveCode(userId);
    if (!rec || new Date(rec.expires_at) < new Date()) {
        throw new AppError('The code has expired or was not requested. Please request a new code.', 400);
    }
    if (rec.attempts >= MAX_ATTEMPTS) throw new AppError('Too many wrong attempts. Please request a new code.', 429);
    if (!isMatch(rec.code_hash, hashCode(userId, rec.email, code))) {
        await repo.addAttempt(rec.id);
        throw new AppError('Wrong code. Please check and try again.', 400);
    }
    try {
        await repo.setVerifiedEmail(userId, rec.email);
    } catch (err) {
        if (err.code === '23505') throw new AppError(EMAIL_TAKEN, 409);
        throw err;
    }
    await repo.markUsed(rec.id);
    return exports.getProfile(userId);
};