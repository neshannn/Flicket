import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

const fullName = process.env.ADMIN_NAME || 'Flicket Admin';
const email = (process.env.ADMIN_EMAIL || 'admin@flicket.com').toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD || 'Admin@123';

async function main() {
  const passwordHash = await bcrypt.hash(password, 10);

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);

  if (existing.length > 0) {
    await pool.query(
      'UPDATE users SET full_name = ?, password_hash = ?, role = ? WHERE id = ?',
      [fullName, passwordHash, 'admin', existing[0].id]
    );
    console.log(`Updated existing account ${email} to admin.`);
  } else {
    await pool.query(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [fullName, email, passwordHash, 'admin']
    );
    console.log(`Created admin account ${email}.`);
  }

  console.log(`Admin login -> email: ${email} | password: ${password}`);
  await pool.end();
}

main().catch(async (error) => {
  console.error('Failed to seed admin:', error.message);
  await pool.end();
  process.exit(1);
});
