const service = require('../services/candidate.service');
const { success } = require('../utils/response');

const wrap = (fn, message) => async (req, res, next) => {
    try {
        res.set('Cache-Control', 'no-store');
        success(res, await fn(req), message);
    } catch (err) {
        next(err);
    }
};

exports.getProfile = wrap(async (req) => ({ profile: await service.getProfile(req.user.id) }));
exports.saveProfile = wrap(async (req) => ({ profile: await service.saveProfile(req.user.id, req.body) }), 'Profile saved');
exports.sendEmailCode = wrap((req) => service.sendEmailCode(req.user.id, req.body.email), 'Verification code sent');
exports.verifyEmailCode = wrap(
    async (req) => ({ profile: await service.verifyEmailCode(req.user.id, req.body.code) }),
    'Email verified'
);