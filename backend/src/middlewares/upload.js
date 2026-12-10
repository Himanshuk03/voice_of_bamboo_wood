const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const AppError = require('../utils/AppError');

const ROOT = path.join(__dirname, '../../uploads');
const IMG_DIR = path.join(ROOT, 'products');
const MODEL_DIR = path.join(ROOT, 'models');
fs.mkdirSync(IMG_DIR, { recursive: true });
fs.mkdirSync(MODEL_DIR, { recursive: true });

// The file extension comes from our own rules, never from the user's file name
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, file.fieldname === 'model' ? MODEL_DIR : IMG_DIR),
  filename: (req, file, cb) => {
    const ext = file.fieldname === 'model' ? '.glb' : EXT[file.mimetype];
    cb(null, crypto.randomBytes(16).toString('hex') + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 6 },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'images') {
      return EXT[file.mimetype]
        ? cb(null, true)
        : cb(new AppError('Only JPG, PNG or WEBP images are allowed', 400));
    }
    if (file.fieldname === 'model') {
      return /\.glb$/i.test(file.originalname)
        ? cb(null, true)
        : cb(new AppError('The 3D model must be a .glb file', 400));
    }
    return cb(new AppError('Unexpected file', 400));
  },
});

const fields = upload.fields([
  { name: 'images', maxCount: 5 },
  { name: 'model', maxCount: 1 },
]);

const allFiles = (req) => [...((req.files && req.files.images) || []), ...((req.files && req.files.model) || [])];

const discardUploads = (req) => allFiles(req).forEach((f) => fs.unlink(f.path, () => { }));

const head = (p, n) => {
  const b = Buffer.alloc(n);
  const fd = fs.openSync(p, 'r');
  fs.readSync(fd, b, 0, n, 0);
  fs.closeSync(fd);
  return b;
};

// Check the real first bytes of every file, and the 2 MB image limit
const verify = (req, res, next) => {
  try {
    for (const f of (req.files && req.files.images) || []) {
      if (f.size > 2 * 1024 * 1024) throw new AppError('Each image must be 2 MB or smaller', 400);
      const b = head(f.path, 12);
      const jpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
      const png = b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
      const webp = b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP';
      if (!(jpg || png || webp)) throw new AppError('One of the files is not a valid image', 400);
    }
    for (const f of (req.files && req.files.model) || []) {
      if (head(f.path, 4).toString('latin1') !== 'glTF') throw new AppError('This file is not a valid .glb 3D model', 400);
    }
    next();
  } catch (err) {
    discardUploads(req);
    next(err);
  }
};

exports.uploadProductMedia = [fields, verify];
exports.discardUploads = discardUploads;