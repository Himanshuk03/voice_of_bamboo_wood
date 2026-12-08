// const AppError = require('../utils/AppError');
// const repo = require('../repositories/seller.repository');

// exports.apply = async (userId, { shop_name, email }) => {
//   const profile = await repo.createApplication({ userId, shop_name, email });
//   if (!profile) throw new AppError('You have already applied as a seller', 409);
//   return profile;
// };

// exports.getApplication = async (userId) => (await repo.getProfile(userId)) || null;




const AppError = require('../utils/AppError');
const repo = require('../repositories/seller.repository');
const { encrypt, hashValue } = require('../utils/encryption');
const { isValidAadhaar } = require('../utils/verhoeff');
const { isValidLocation } = require('../utils/locations');

exports.getApplication = async (userId) => (await repo.getProfile(userId)) || null;

exports.saveProfile = async (userId, body) => {
  const existing = await repo.getProfile(userId);
  if (!existing) throw new AppError('Seller profile not found', 404);

  const newName = body.name ? body.name.trim() : '';
  const nameChanged = newName && newName !== existing.name;
  if (nameChanged && existing.name_edit_count >= 1) {
    throw new AppError('You already edited your name one time. Maximum edit allowed is 1 time.', 400);
  }

  const cur = {
    line1: body.cur_line1,
    line2: body.cur_line2 || null,
    city: body.cur_city,
    state: body.cur_state,
    pincode: body.cur_pincode,
    country: body.cur_country,
  };
  const same = body.perm_same_as_current;
  const perm = same
    ? { ...cur }
    : {
        line1: body.perm_line1,
        line2: body.perm_line2 || null,
        city: body.perm_city,
        state: body.perm_state,
        pincode: body.perm_pincode,
        country: body.perm_country,
      };

  if (!isValidLocation(cur.state, cur.city)) {
    throw new AppError('Please select a valid state and city for the current address', 400);
  }
  if (!same && !isValidLocation(perm.state, perm.city)) {
    throw new AppError('Please select a valid state and city for the permanent address', 400);
  }

  // PAN and Aadhaar can be saved only once. After that the stored values are kept.
  const data = { shop_name: body.shop_name, cur, perm, same };

  if (!existing.has_pan) {
    if (!body.pan) throw new AppError('PAN number is required', 400);
    data.pan_encrypted = encrypt(body.pan);
    data.pan_last4 = body.pan.slice(-4);
    data.pan_hash = hashValue('pan', body.pan);
  }

  if (!existing.has_aadhaar) {
    if (!body.aadhaar) throw new AppError('Aadhaar number is required', 400);
    if (!isValidAadhaar(body.aadhaar)) throw new AppError('Enter a valid Aadhaar number', 400);
    data.aadhaar_encrypted = encrypt(body.aadhaar);
    data.aadhaar_last4 = body.aadhaar.slice(-4);
    data.aadhaar_hash = hashValue('aadhaar', body.aadhaar);
  }

  try {
    await repo.saveProfile(userId, data);
  } catch (err) {
    if (err.code === '23505') {
      const c = String(err.constraint);
      if (c.includes('aadhaar')) {
        throw new AppError('This Aadhaar number is already registered with another seller.', 409);
      }
      if (c.includes('pan')) {
        throw new AppError('This PAN number is already registered with another seller.', 409);
      }
    }
    throw err;
  }

  if (nameChanged && !(await repo.updateName(userId, newName))) {
    throw new AppError('You already edited your name one time. Maximum edit allowed is 1 time.', 400);
  }

  return repo.getProfile(userId);
};