const AppError = require('./AppError');
const pool = require('../config/db');

// 1) Our own database (imported dataset). 2) If the code is not there, the online directory.
exports.lookupIfsc = async (ifsc) => {
  try {
    const { rows } = await pool.query(
      'SELECT ifsc, bank, branch, city, state FROM ifsc_branches WHERE ifsc = $1',
      [ifsc]
    );
    if (rows[0]) {
      const d = rows[0];
      return { ifsc: d.ifsc, bank_name: d.bank, branch_name: d.branch, city: d.city, state: d.state };
    }
  } catch (err) {
    console.error('Local IFSC lookup failed:', err.message); // fall through to the online check
  }

  let res;
  try {
    res = await fetch(`https://ifsc.razorpay.com/${ifsc}`, { signal: AbortSignal.timeout(6000) });
  } catch {
    throw new AppError('Could not verify the IFSC code right now. Please try again in a moment.', 503);
  }
  if (res.status === 404) throw new AppError('This IFSC code was not found. Please check it.', 400);
  if (!res.ok) throw new AppError('Could not verify the IFSC code right now. Please try again.', 503);

  const d = await res.json();
  if (!d.BANK || !d.BRANCH) throw new AppError('This IFSC code was not found. Please check it.', 400);
  return { ifsc: d.IFSC || ifsc, bank_name: d.BANK, branch_name: d.BRANCH, city: d.CITY, state: d.STATE };
};