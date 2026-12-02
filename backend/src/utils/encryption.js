const crypto = require('crypto');

const getKey = () => {
  const k = process.env.DATA_ENCRYPTION_KEY;
  if (!k || !/^[0-9a-fA-F]{64}$/.test(k)) {
    throw new Error('DATA_ENCRYPTION_KEY must be 64 hex characters (see .env)');
  }
  return Buffer.from(k, 'hex');
};

// Output = base64( iv + authTag + encrypted )
exports.encrypt = (text) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);
  const enc = Buffer.concat([cipher.update(String(text), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), enc]).toString('base64');
};

exports.decrypt = (payload) => {
  const buf = Buffer.from(payload, 'base64');
  const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), buf.subarray(0, 12));
  decipher.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString('utf8');
};

// One-way fingerprint, used only to detect "this PAN/Aadhaar is already used"
exports.hashValue = (label, value) =>
  crypto.createHmac('sha256', getKey()).update(`${label}:${value}`).digest('hex');