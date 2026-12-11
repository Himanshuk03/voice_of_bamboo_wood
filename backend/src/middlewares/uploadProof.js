const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const AppError = require('../utils/AppError');

// NOT inside "uploads", so it is never served publicly
const PROOF_DIR = path.join(__dirname, '../../private_uploads/address_proofs');
fs.mkdirSync(PROOF_DIR, { recursive: true });

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, PROOF_DIR),
    filename: (req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + EXT[file.mimetype]),
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 3 },
  fileFilter: (req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new AppError('Only JPG, PNG or WEBP images are allowed', 400)),
});

const discardProofs = (req) => (req.files || []).forEach((f) => fs.unlink(f.path, () => {}));

// The browser's file type can be faked, so also check the real first bytes of each file
const verifyImages = (req, res, next) => {
  try {
    for (const f of req.files || []) {
      const buf = Buffer.alloc(12);
      const fd = fs.openSync(f.path, 'r');
      fs.readSync(fd, buf, 0, 12, 0);
      fs.closeSync(fd);
      const jpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
      const png = buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
      const webp = buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP';
      if (!(jpg || png || webp)) throw new AppError('One of the files is not a valid image', 400);
    }
    next();
  } catch (err) {
    discardProofs(req);
    next(err);
  }
};

exports.uploadProof = [upload.array('proofs', 3), verifyImages];
exports.discardProofs = discardProofs;
exports.PROOF_DIR = PROOF_DIR;