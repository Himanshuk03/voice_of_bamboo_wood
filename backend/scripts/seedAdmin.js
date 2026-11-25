require('dotenv').config();
const pool = require('../src/config/db');

(async () => {
  const mobile = process.env.ADMIN_MOBILE;
  const name = process.env.ADMIN_NAME || 'Admin';
  if (!/^[6-9]\d{9}$/.test(mobile || '')) {
    console.error('Set a valid ADMIN_MOBILE in .env');
    process.exit(1);
  }
  await pool.query(
    `INSERT INTO users (name, mobile, role) VALUES ($1, $2, 'ADMIN')
     ON CONFLICT (mobile) DO UPDATE SET role = 'ADMIN'`,
    [name, mobile]
  );
  console.log(`Admin ready: ${mobile}`);
  await pool.end();
})();