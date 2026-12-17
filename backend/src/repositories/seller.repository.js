const pool = require('../config/db');

// Safe columns only. The encrypted PAN/Aadhaar never leave the database through this query.
const PROFILE_SELECT = `
  SELECT sp.user_id, sp.shop_name, sp.approval_status, sp.profile_completed,
         (sp.pan_hash IS NOT NULL) AS has_pan, sp.pan_last4,
         (sp.aadhaar_hash IS NOT NULL) AS has_aadhaar, sp.aadhaar_last4,
         sp.cur_line1, sp.cur_line2, sp.cur_city, sp.cur_state, sp.cur_pincode, sp.cur_country,
         sp.perm_same_as_current,
         sp.perm_line1, sp.perm_line2, sp.perm_city, sp.perm_state, sp.perm_pincode, sp.perm_country,
                           u.name, u.mobile, u.email, u.name_edit_count,
         (SELECT COUNT(*)::int FROM seller_bank_accounts b
                      WHERE b.seller_id = sp.user_id AND b.cheque_file IS NOT NULL) AS bank_count,
         sp.ship_from, sp.addr_proof_type, sp.addr_proof_other,
         COALESCE((SELECT json_agg(a.id ORDER BY a.position, a.id)
                     FROM seller_address_proofs a WHERE a.seller_id = sp.user_id), '[]'::json) AS proof_ids
    FROM seller_profiles sp
    JOIN users u ON u.id = sp.user_id`;

exports.getProfile = async (userId) => {
  const { rows } = await pool.query(`${PROFILE_SELECT} WHERE sp.user_id = $1`, [userId]);
  return rows[0];
};

// COALESCE keeps the old PAN/Aadhaar when no new value is given (they are locked once saved)
exports.saveProfile = (userId, d) =>
  pool.query(
    `UPDATE seller_profiles SET
        shop_name = $2,
        pan_encrypted = COALESCE($3, pan_encrypted),
        pan_last4 = COALESCE($4, pan_last4),
        pan_hash = COALESCE($5, pan_hash),
        aadhaar_encrypted = COALESCE($6, aadhaar_encrypted),
        aadhaar_last4 = COALESCE($7, aadhaar_last4),
        aadhaar_hash = COALESCE($8, aadhaar_hash),
        cur_line1 = $9, cur_line2 = $10, cur_city = $11, cur_state = $12,
        cur_pincode = $13, cur_country = $14,
        perm_same_as_current = $15,
        perm_line1 = $16, perm_line2 = $17, perm_city = $18, perm_state = $19,
        perm_pincode = $20, perm_country = $21,
        ship_from = $22,
        profile_completed = TRUE,
        profile_completed_at = COALESCE(profile_completed_at, NOW())
      WHERE user_id = $1`,
    [
      userId, d.shop_name,
      d.pan_encrypted, d.pan_last4, d.pan_hash,
      d.aadhaar_encrypted, d.aadhaar_last4, d.aadhaar_hash,
      d.cur.line1, d.cur.line2, d.cur.city, d.cur.state, d.cur.pincode, d.cur.country,
      d.same,
      d.perm.line1, d.perm.line2, d.perm.city, d.perm.state, d.perm.pincode, d.perm.country,
            d.shipFrom,
    ]
  );




// Atomic: only works while the name has never been edited. Returns true if the name was changed.
exports.updateName = async (userId, name) => {
  const r = await pool.query(
    `UPDATE users SET name = $2, name_edit_count = name_edit_count + 1
      WHERE id = $1 AND role = 'SELLER' AND name_edit_count < 1`,
    [userId, name]
  );
  return r.rowCount > 0;
};

// Replaces the address-proof type and images. Returns { status, removed? }
exports.saveProofs = async (userId, d) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const sp = await client.query('SELECT 1 FROM seller_profiles WHERE user_id = $1 FOR UPDATE', [userId]);
    if (!sp.rows[0]) {
      await client.query('ROLLBACK');
      return { status: 'NOT_FOUND' };
    }
    const cur = (
      await client.query('SELECT id, file FROM seller_address_proofs WHERE seller_id = $1 ORDER BY position, id', [userId])
    ).rows;
    const keep = new Set(d.keepIds.map(String));
    const kept = cur.filter((r) => keep.has(String(r.id)));
    const removed = cur.filter((r) => !keep.has(String(r.id)));
    const total = kept.length + d.newFiles.length;
    if (total > 3) {
      await client.query('ROLLBACK');
      return { status: 'TOO_MANY' };
    }
    if (total < 1) {
      await client.query('ROLLBACK');
      return { status: 'NO_FILE' };
    }
    if (removed.length) {
      await client.query('DELETE FROM seller_address_proofs WHERE id = ANY($1::bigint[])', [removed.map((r) => r.id)]);
    }
    let pos = 0;
    for (const k of kept) {
      await client.query('UPDATE seller_address_proofs SET position = $2 WHERE id = $1', [k.id, pos]);
      pos += 1;
    }
    for (const file of d.newFiles) {
      await client.query('INSERT INTO seller_address_proofs (seller_id, file, position) VALUES ($1, $2, $3)', [userId, file, pos]);
      pos += 1;
    }
    await client.query('UPDATE seller_profiles SET addr_proof_type = $2, addr_proof_other = $3 WHERE user_id = $1', [
      userId, d.type, d.other,
    ]);
    await client.query('COMMIT');
    return { status: 'OK', removed: removed.map((r) => r.file) };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

exports.getProofFile = async (fileId, sellerId) => {
  const { rows } = await pool.query('SELECT file FROM seller_address_proofs WHERE id = $1 AND seller_id = $2', [fileId, sellerId]);
  return rows[0] ? rows[0].file : null;
};

// Hello, myself Himanshu. In this small clip, I demonstrated the work flow of my ongoing project "Voice Of BAmboo Wood (Music Learning & Multi Vendor Platform)", where the one who wants to learn Hindustaani Classical Flute Sangeet, they can avail tutions, purchase products, with real time transactions(this payment module is in progress).
// I have used tech tools-  ReactJ, Vite, Redux, Node(for backend runtime enviornment for executing javascript), expressJs, PGSql, Joi- multer, jwt, and at last Razorpay is in progress.
// It is role based- 3 roles total- 1) Candidate, 2)Seller, 3) Admin (myself).
// In this included Seller Kyc & ifsclookup fetcing details from git site  I have downloaded file for ifsc fetching things.
// Implemented private file storage (cheque book image/ adress proof with magic byte checks), 1- bank per IFSCrule so that seller cant add more than one bank account details under same bank. and cascading Bank- state-District Branch ifsc automatic fetching.)
//Product catalog & cart etc. Let we start clip video demo. Thank-You.