const pool = require('../config/db');

const SAFE = `id, holder_name, bank_name, branch_name, ifsc, account_last4, is_primary, created_at`;

exports.list = async (sellerId) => {
  const { rows } = await pool.query(
    `SELECT ${SAFE} FROM seller_bank_accounts WHERE seller_id = $1 ORDER BY is_primary DESC, id`,
    [sellerId]
  );
  return rows;
};

// Returns 'OK', 'MAX' or 'DUPLICATE'. The seller row is locked so two quick clicks cannot add a 4th account.
exports.add = async (d) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT 1 FROM seller_profiles WHERE user_id = $1 FOR UPDATE', [d.sellerId]);
    const count = await client.query(
      'SELECT COUNT(*)::int AS n FROM seller_bank_accounts WHERE seller_id = $1',
      [d.sellerId]
    );
    if (count.rows[0].n >= 3) {
      await client.query('ROLLBACK');
      return 'MAX';
    }
    const primary = count.rows[0].n === 0 || d.isPrimary;
    if (primary) {
      await client.query('UPDATE seller_bank_accounts SET is_primary = FALSE WHERE seller_id = $1', [d.sellerId]);
    }
    await client.query(
      `INSERT INTO seller_bank_accounts
         (seller_id, holder_name, bank_name, branch_name, ifsc, account_encrypted, account_last4, account_hash, is_primary)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [d.sellerId, d.holderName, d.bankName, d.branchName, d.ifsc, d.encrypted, d.last4, d.hash, primary]
    );
    await client.query('COMMIT');
    return 'OK';
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505' && String(err.constraint).includes('account_hash')) return 'DUPLICATE';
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

exports.remove = async (id, sellerId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const del = await client.query(
      'DELETE FROM seller_bank_accounts WHERE id = $1 AND seller_id = $2 RETURNING is_primary',
      [id, sellerId]
    );
    if (!del.rows[0]) {
      await client.query('ROLLBACK');
      return false;
    }
    if (del.rows[0].is_primary) {
      await client.query(
        `UPDATE seller_bank_accounts SET is_primary = TRUE
          WHERE id = (SELECT id FROM seller_bank_accounts WHERE seller_id = $1 ORDER BY id LIMIT 1)`,
        [sellerId]
      );
    }
    await client.query('COMMIT');
    return true;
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