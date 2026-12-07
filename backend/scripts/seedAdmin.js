require('dotenv').config();
const pool = require('../src/config/db');

(async () => {
  const mobile = process.env.ADMIN_MOBILE;
  const name = process.env.ADMIN_NAME || 'Admin';
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase() || null;
  if (!/^[6-9]\d{9}$/.test(mobile || '')) {
    console.error('Set a valid ADMIN_MOBILE in .env');
    process.exit(1);
  }
  await pool.query(
    `INSERT INTO users (name, mobile, email, role) VALUES ($1, $2, $3, 'ADMIN')
     ON CONFLICT (mobile) DO UPDATE SET role = 'ADMIN', email = COALESCE(EXCLUDED.email, users.email)`,
    [name, mobile, email]
  );
  console.log(`Admin ready: ${mobile}${email ? ' / ' + email : ''}`);
  await pool.end();
})();