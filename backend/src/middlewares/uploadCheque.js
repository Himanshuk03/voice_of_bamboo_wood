const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const AppError = require('../utils/AppError');

// NOT inside "uploads", so it is never served publicly
const CHEQUE_DIR = path.join(__dirname, '../../private_uploads/cheques');
fs.mkdirSync(CHEQUE_DIR, { recursive: true });

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const upload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => cb(null, CHEQUE_DIR),
        filename: (req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + EXT[file.mimetype]),
    }),
    limits: { fileSize: 2 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) =>
        EXT[file.mimetype] ? cb(null, true) : cb(new AppError('Only JPG, PNG or WEBP images are allowed', 400)),
});

// The browser's file type can be faked, so also check the real first bytes of the file
const verifyImage = (req, res, next) => {
    if (!req.file) return next();
    const buf = Buffer.alloc(12);
    const fd = fs.openSync(req.file.path, 'r');
    fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);
    const jpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const png = buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
    const webp = buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP';
    if (!(jpg || png || webp)) {
        fs.unlink(req.file.path, () => { });
        return next(new AppError('This file is not a valid image', 400));
    }
    next();
};

exports.uploadCheque = [upload.single('cheque'), verifyImage];
exports.CHEQUE_DIR = CHEQUE_DIR;