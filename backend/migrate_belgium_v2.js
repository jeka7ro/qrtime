require('dotenv').config();
const db = require('./db');

async function migrateBelgiumV2() {
  console.log('[MIGRATION] Starting non-destructive Belgian employee contract/CP/Dimona migration...');
  try {
    await db.query('BEGIN');

    await db.query(`
      ALTER TABLE qrp_employees
      ADD COLUMN IF NOT EXISTS contract_type VARCHAR(32) DEFAULT 'CDI',
      ADD COLUMN IF NOT EXISTS commission_paritaire VARCHAR(32),
      ADD COLUMN IF NOT EXISTS dimona_status VARCHAR(32),
      ADD COLUMN IF NOT EXISTS dimona_reference VARCHAR(120);
    `);

    await db.query('COMMIT');
    console.log('[MIGRATION] Belgian employee fields migration completed successfully.');
  } catch (err) {
    await db.query('ROLLBACK');
    console.error('[MIGRATION] Error applying Belgian employee fields migration:', err);
    throw err;
  }
}

if (require.main === module) {
  migrateBelgiumV2()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { migrateBelgiumV2 };
