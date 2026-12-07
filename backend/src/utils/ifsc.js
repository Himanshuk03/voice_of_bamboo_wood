const AppError = require('./AppError');

// Asks the public IFSC directory. The bank and branch always come from here, never from the browser.
exports.lookupIfsc = async (ifsc) => {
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