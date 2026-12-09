// const pool = require('../config/db');

// const SAFE = `id, holder_name, bank_name, branch_name, ifsc, account_last4, is_primary, created_at`;

// exports.list = async (sellerId) => {
//   const { rows } = await pool.query(
//     `SELECT ${SAFE} FROM seller_bank_accounts WHERE seller_id = $1 ORDER BY is_primary DESC, id`,
//     [sellerId]
//   );
//   return rows;
// };

// // Returns 'OK', 'MAX' or 'DUPLICATE'. The seller row is locked so two quick clicks cannot add a 4th account.
// exports.add = async (d) => {
//   const client = await pool.connect();
//   try {
//     await client.query('BEGIN');
//     await client.query('SELECT 1 FROM seller_profiles WHERE user_id = $1 FOR UPDATE', [d.sellerId]);
//     const count = await client.query(
//       'SELECT COUNT(*)::int AS n FROM seller_bank_accounts WHERE seller_id = $1',
//       [d.sellerId]
//     );
//     if (count.rows[0].n >= 3) {
//       await client.query('ROLLBACK');
//       return 'MAX';
//     }
//     const primary = count.rows[0].n === 0 || d.isPrimary;
//     if (primary) {
//       await client.query('UPDATE seller_bank_accounts SET is_primary = FALSE WHERE seller_id = $1', [d.sellerId]);
//     }
//     await client.query(
//       `INSERT INTO seller_bank_accounts
//          (seller_id, holder_name, bank_name, branch_name, ifsc, account_encrypted, account_last4, account_hash, is_primary)
//        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
//       [d.sellerId, d.holderName, d.bankName, d.branchName, d.ifsc, d.encrypted, d.last4, d.hash, primary]
//     );
//     await client.query('COMMIT');
//     return 'OK';
//   } catch (err) {
//     await client.query('ROLLBACK');
//     if (err.code === '23505' && String(err.constraint).includes('account_hash')) return 'DUPLICATE';
//     throw err;
//   } finally {
//     client.release();
//   }
// };

// exports.setPrimary = async (id, sellerId) => {
//   const client = await pool.connect();
//   try {
//     await client.query('BEGIN');
//     const found = await client.query('SELECT id FROM seller_bank_accounts WHERE id = $1 AND seller_id = $2', [id, sellerId]);
//     if (!found.rows[0]) {
//       await client.query('ROLLBACK');
//       return false;
//     }
//     await client.query('UPDATE seller_bank_accounts SET is_primary = FALSE WHERE seller_id = $1', [sellerId]);
//     await client.query('UPDATE seller_bank_accounts SET is_primary = TRUE WHERE id = $1', [id]);
//     await client.query('COMMIT');
//     return true;
//   } catch (err) {
//     await client.query('ROLLBACK');
//     throw err;
//   } finally {
//     client.release();
//   }
// };

// exports.remove = async (id, sellerId) => {
//   const client = await pool.connect();
//   try {
//     await client.query('BEGIN');
//     const del = await client.query(
//       'DELETE FROM seller_bank_accounts WHERE id = $1 AND seller_id = $2 RETURNING is_primary',
//       [id, sellerId]
//     );
//     if (!del.rows[0]) {
//       await client.query('ROLLBACK');
//       return false;
//     }
//     if (del.rows[0].is_primary) {
//       await client.query(
//         `UPDATE seller_bank_accounts SET is_primary = TRUE
//           WHERE id = (SELECT id FROM seller_bank_accounts WHERE seller_id = $1 ORDER BY id LIMIT 1)`,
//         [sellerId]
//       );
//     }
//     await client.query('COMMIT');
//     return true;
//   } catch (err) {
//     await client.query('ROLLBACK');
//     throw err;
//   } finally {
//     client.release();
//   }
// };

// exports.getForReveal = async (bankId, sellerId) => {
//   const { rows } = await pool.query(
//     'SELECT account_encrypted, holder_name, ifsc FROM seller_bank_accounts WHERE id = $1 AND seller_id = $2',
//     [bankId, sellerId]
//   );
//   return rows[0];
// };

// exports.logReveal = (adminId, sellerId, bankId) =>
//   pool.query('INSERT INTO bank_reveal_log (admin_id, seller_id, bank_account_id) VALUES ($1, $2, $3)', [
//     adminId,
//     sellerId,
//     bankId,
//   ]);



const pool = require('../config/db');

const SAFE = `id, holder_name, bank_name, branch_name, ifsc, account_last4, is_primary,
              (cheque_file IS NOT NULL) AS has_cheque, created_at`;

exports.list = async (sellerId) => {
  const { rows } = await pool.query(
    `SELECT ${SAFE} FROM seller_bank_accounts WHERE seller_id = $1 ORDER BY is_primary DESC, id`,
    [sellerId]
  );
  return rows;
};

exports.getFull = async (id, sellerId) => {
  const { rows } = await pool.query(
    'SELECT account_encrypted, cheque_file, ifsc FROM seller_bank_accounts WHERE id = $1 AND seller_id = $2',
    [id, sellerId]
  );
  return rows[0];
};

exports.getChequeFile = async (id, sellerId) => {
  const { rows } = await pool.query(
    'SELECT cheque_file FROM seller_bank_accounts WHERE id = $1 AND seller_id = $2',
    [id, sellerId]
  );
  return rows[0] ? rows[0].cheque_file : null;
};

// Returns { status: 'OK', id } | { status: 'MAX' } | { status: 'DUPLICATE' }
exports.add = async (d) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT 1 FROM seller_profiles WHERE user_id = $1 FOR UPDATE', [d.sellerId]);
    const count = await client.query('SELECT COUNT(*)::int AS n FROM seller_bank_accounts WHERE seller_id = $1', [d.sellerId]);
    if (count.rows[0].n >= 3) {
      await client.query('ROLLBACK');
      return { status: 'MAX' };
    }
    const primary = count.rows[0].n === 0; // the first account is primary automatically
    const ins = await client.query(
      `INSERT INTO seller_bank_accounts
         (seller_id, holder_name, bank_name, branch_name, ifsc, account_encrypted, account_last4, account_hash, is_primary, cheque_file, bank_code)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
      [d.sellerId, d.holderName, d.bankName, d.branchName, d.ifsc, d.encrypted, d.last4, d.hash, primary, d.chequeFile, d.ifsc.slice(0, 4)]
    );
    await client.query('COMMIT');
    return { status: 'OK', id: ins.rows[0].id };
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505' && String(err.constraint).includes('account_hash')) return { status: 'DUPLICATE' };
    if (err.code === '23505' && String(err.constraint).includes('one_bank_per_seller')) return { status: 'SAME_BANK' };
    throw err;
  } finally {
    client.release();
  }
};

// Returns { status: 'OK', oldFile } | { status: 'NOT_FOUND' } | { status: 'DUPLICATE' }
exports.update = async (id, sellerId, d) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const old = await client.query(
      'SELECT cheque_file FROM seller_bank_accounts WHERE id = $1 AND seller_id = $2 FOR UPDATE',
      [id, sellerId]
    );
    if (!old.rows[0]) {
      await client.query('ROLLBACK');
      return { status: 'NOT_FOUND' };
    }
    await client.query(
      `UPDATE seller_bank_accounts
          SET holder_name = $3, bank_name = $4, branch_name = $5, ifsc = $6,
              account_encrypted = $7, account_last4 = $8, account_hash = $9,
              cheque_file = COALESCE($10, cheque_file), bank_code = $11, updated_at = NOW()
        WHERE id = $1 AND seller_id = $2`,
      [id, sellerId, d.holderName, d.bankName, d.branchName, d.ifsc, d.encrypted, d.last4, d.hash, d.chequeFile, d.ifsc.slice(0, 4)]
    );
    await client.query('COMMIT');
    return { status: 'OK', oldFile: d.chequeFile ? old.rows[0].cheque_file : null };
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505' && String(err.constraint).includes('account_hash')) return { status: 'DUPLICATE' };
    if (err.code === '23505' && String(err.constraint).includes('one_bank_per_seller')) return { status: 'SAME_BANK' };
    throw err;
  } finally {
    client.release();
  }
};

exports.setPrimary = async (id, sellerId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query('SELECT id FROM seller_bank_accounts WHERE id = $1 AND seller_id = $2', [id, sellerId]);
    if (!found.rows[0]) {
      await client.query('ROLLBACK');
      return false;
    }
    await client.query('UPDATE seller_bank_accounts SET is_primary = FALSE WHERE seller_id = $1', [sellerId]);
    await client.query('UPDATE seller_bank_accounts SET is_primary = TRUE WHERE id = $1', [id]);
    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

// The last remaining account can never be deleted (needed for settlement)
exports.remove = async (id, sellerId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT 1 FROM seller_profiles WHERE user_id = $1 FOR UPDATE', [sellerId]);
    const count = await client.query('SELECT COUNT(*)::int AS n FROM seller_bank_accounts WHERE seller_id = $1', [sellerId]);
    if (count.rows[0].n <= 1) {
      await client.query('ROLLBACK');
      return { status: 'LAST' };
    }
    const del = await client.query(
      'DELETE FROM seller_bank_accounts WHERE id = $1 AND seller_id = $2 RETURNING is_primary, cheque_file',
      [id, sellerId]
    );
    if (!del.rows[0]) {
      await client.query('ROLLBACK');
      return { status: 'NOT_FOUND' };
    }
    if (del.rows[0].is_primary) {
      await client.query(
        `UPDATE seller_bank_accounts SET is_primary = TRUE
          WHERE id = (SELECT id FROM seller_bank_accounts WHERE seller_id = $1 ORDER BY id LIMIT 1)`,
        [sellerId]
      );
    }
    await client.query('COMMIT');
    return { status: 'OK', oldFile: del.rows[0].cheque_file };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

exports.getForReveal = async (bankId, sellerId) => {
  const { rows } = await pool.query(
    'SELECT account_encrypted, holder_name, ifsc FROM seller_bank_accounts WHERE id = $1 AND seller_id = $2',
    [bankId, sellerId]
  );
  return rows[0];
};

exports.logReveal = (adminId, sellerId, bankId) =>
  pool.query('INSERT INTO bank_reveal_log (admin_id, seller_id, bank_account_id) VALUES ($1, $2, $3)', [
    adminId,
    sellerId,
    bankId,
  ]);

// Does this seller already have an account of the same bank? (excludeId = the account being edited)
exports.findSameBank = async (sellerId, code, excludeId) => {
  const { rows } = await pool.query(
    `SELECT bank_name FROM seller_bank_accounts
      WHERE seller_id = $1 AND bank_code = $2 AND ($3::bigint IS NULL OR id <> $3::bigint)
      LIMIT 1`,
    [sellerId, code, excludeId || null]
  );
  return rows[0];
};