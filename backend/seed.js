require('dotenv').config();
const pool = require('./db');
const bcrypt = require('bcrypt');

async function seed() {
  try {
    const email = (process.env.SEED_ADMIN_EMAIL || '').trim().toLowerCase();
    const plainPassword = process.env.SEED_ADMIN_PASSWORD || '';
    const role = 'SUPERADMIN';

    if (!email || !plainPassword) {
      console.error('SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in backend/.env before seeding.');
      process.exitCode = 1;
      return;
    }

    const passwordHash = await bcrypt.hash(plainPassword, 10);
    const checkUser = await pool.query('SELECT id FROM qrp_users WHERE LOWER(email) = LOWER($1)', [email]);

    if (checkUser.rows.length > 0) {
      console.log('Superadmin user already exists.');
    } else {
      await pool.query(
        'INSERT INTO qrp_users (email, password_hash, role) VALUES ($1, $2, $3)',
        [email, passwordHash, role]
      );
      console.log('Superadmin user created successfully.');
    }
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();
