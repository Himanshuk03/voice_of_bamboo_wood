const pool = require('../config/db');

const IMAGES = `COALESCE((SELECT json_agg(json_build_object('id', i.id, 'url', i.url) ORDER BY i.position, i.id)
                            FROM product_images i WHERE i.product_id = p.id), '[]'::json) AS images`;
exports.IMAGES_SQL = IMAGES;

const COLS = `p.id, p.seller_id, p.name, p.type, p.description, p.price, p.mrp, p.stock, p.image_url, p.model_url,
              p.flute_types, p.approval_status, p.is_active, p.created_at, p.updated_at, ${IMAGES}`;

exports.getById = async (id) => {
  const { rows } = await pool.query(`SELECT ${COLS} FROM products p WHERE p.id = $1`, [id]);
  return rows[0];
};

// One product with its seller shop name. publicOnly = only PASS products (Buy Flutes side).
exports.getDetail = async (id, publicOnly) => {
  const { rows } = await pool.query(
    `SELECT ${COLS}, sp.shop_name
       FROM products p
       JOIN seller_profiles sp ON sp.user_id = p.seller_id
      WHERE p.id = $1 AND p.is_active = TRUE ${publicOnly ? "AND p.approval_status = 'APPROVED'" : ''}`,
    [id]
  );
  return rows[0];
};

exports.create = async (d) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO products
         (seller_id, name, type, description, price, mrp, stock, image_url, model_url, flute_types, approval_status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::text[],'PENDING') RETURNING id`,
      [d.seller_id, d.name, d.type, d.description || null, d.price, d.mrp || null, d.stock, d.images[0], d.model_url, d.flute_types]
    );
    const id = rows[0].id;
    for (let i = 0; i < d.images.length; i += 1) {
      await client.query('INSERT INTO product_images (product_id, url, position) VALUES ($1, $2, $3)', [id, d.images[i], i]);
    }
    await client.query('COMMIT');
    return exports.getById(id);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

exports.listBySeller = async (sellerId) => {
  const { rows } = await pool.query(
    `SELECT ${COLS} FROM products p WHERE p.seller_id = $1 AND p.is_active = TRUE ORDER BY p.updated_at DESC`,
    [sellerId]
  );
  return rows;
};

// Returns { status, product?, removed? }
exports.update = async (id, sellerId, d) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const cur = await client.query(
      'SELECT * FROM products WHERE id = $1 AND seller_id = $2 AND is_active = TRUE FOR UPDATE',
      [id, sellerId]
    );
    if (!cur.rows[0]) {
      await client.query('ROLLBACK');
      return { status: 'NOT_FOUND' };
    }
    const old = cur.rows[0];

    const imgs = (await client.query('SELECT id, url FROM product_images WHERE product_id = $1 ORDER BY position, id', [id])).rows;
    const keepSet = new Set(d.keepIds.map(String));
    const kept = imgs.filter((i) => keepSet.has(String(i.id)));
    const removed = imgs.filter((i) => !keepSet.has(String(i.id)));
    const total = kept.length + d.newImages.length;
    if (total > 5) {
      await client.query('ROLLBACK');
      return { status: 'TOO_MANY' };
    }
    if (total < 1) {
      await client.query('ROLLBACK');
      return { status: 'NO_IMAGE' };
    }

    if (removed.length) {
      await client.query('DELETE FROM product_images WHERE id = ANY($1::bigint[])', [removed.map((r) => r.id)]);
    }
    let pos = 0;
    for (const k of kept) {
      await client.query('UPDATE product_images SET position = $2 WHERE id = $1', [k.id, pos]);
      pos += 1;
    }
    for (const url of d.newImages) {
      await client.query('INSERT INTO product_images (product_id, url, position) VALUES ($1, $2, $3)', [id, url, pos]);
      pos += 1;
    }
    const cover = kept.length ? kept[0].url : d.newImages[0];

    // Price, MRP and stock changes do NOT need re-approval. Everything else does.
    const oldTypes = JSON.stringify([...(old.flute_types || [])].sort());
    const needsReview =
      removed.length > 0 || d.newImages.length > 0 || d.model.change ||
      old.name !== d.name || (old.description || '') !== (d.description || '') || old.type !== d.type ||
      oldTypes !== JSON.stringify(d.flute_types);

    await client.query(
      `UPDATE products SET
          name = $2, type = $3, description = $4, price = $5, mrp = $6, stock = $7, image_url = $8,
          model_url = CASE WHEN $9::boolean THEN $10::text ELSE model_url END,
          flute_types = $11::text[],
          approval_status = CASE WHEN $12::boolean THEN 'PENDING' ELSE approval_status END,
          updated_at = NOW()
        WHERE id = $1`,
      [
        id, d.name, d.type, d.description || null, d.price, d.mrp || null, d.stock, cover,
        d.model.change, d.model.url, d.flute_types, needsReview,
      ]
    );
    await client.query('COMMIT');

    const removedFiles = removed.map((r) => r.url);
    if (d.model.change && old.model_url) removedFiles.push(old.model_url);
    return { status: 'OK', product: await exports.getById(id), removed: removedFiles };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

exports.updateStock = async (id, sellerId, stock) => {
  const { rows } = await pool.query(
    `UPDATE products SET stock = $1, updated_at = NOW()
      WHERE id = $2 AND seller_id = $3 AND is_active = TRUE RETURNING id`,
    [stock, id, sellerId]
  );
  return rows[0] ? exports.getById(rows[0].id) : undefined;
};

exports.softDelete = async (id, sellerId) => {
  const { rows } = await pool.query(
    `UPDATE products SET is_active = FALSE, updated_at = NOW()
      WHERE id = $1 AND seller_id = $2 AND is_active = TRUE RETURNING id`,
    [id, sellerId]
  );
  return rows[0];
};

// Buy Flutes list: only products the admin approved (PASS). A seller on Hold does not hide products.
exports.listPublic = async () => {
  const { rows } = await pool.query(
    `SELECT p.id, p.name, p.type, p.description, p.price, p.mrp, p.stock, p.image_url, p.model_url,
            p.flute_types, p.updated_at, sp.shop_name, ${IMAGES}
       FROM products p
       JOIN seller_profiles sp ON sp.user_id = p.seller_id
      WHERE p.is_active = TRUE AND p.approval_status = 'APPROVED'
      ORDER BY p.created_at DESC, p.id DESC`
  );
  return rows;
};