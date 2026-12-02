require('dotenv').config();
const db = require('./db');

async function migrateHarveyCompliance() {
  console.log('[MIGRATION] Starting non-destructive Harvey Belgian GDPR compliance migration...');
  try {
    await db.query('BEGIN');

    await db.query(`
      ALTER TABLE sales_settings
      ADD COLUMN IF NOT EXISTS legal_entity_name VARCHAR(255),
      ADD COLUMN IF NOT EXISTS legal_vat_number VARCHAR(64),
      ADD COLUMN IF NOT EXISTS legal_address TEXT,
      ADD COLUMN IF NOT EXISTS b2b_generic_only BOOLEAN DEFAULT TRUE NOT NULL,
      ADD COLUMN IF NOT EXISTS disable_open_tracking BOOLEAN DEFAULT TRUE NOT NULL;
    `);

    await db.query(`
      ALTER TABLE sales_leads
      ADD COLUMN IF NOT EXISTS unsubscribed_at TIMESTAMPTZ;
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS sales_unsubscribes (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        domain VARCHAR(255),
        lead_id INTEGER REFERENCES sales_leads(id) ON DELETE SET NULL,
        reason VARCHAR(120),
        ip_address VARCHAR(64),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_sales_unsubscribes_email ON sales_unsubscribes (LOWER(email));
      CREATE INDEX IF NOT EXISTS idx_sales_unsubscribes_domain ON sales_unsubscribes (LOWER(domain));
    `);

    await db.query('COMMIT');
    console.log('[MIGRATION] Harvey GDPR compliance migration completed successfully.');
  } catch (err) {
    await db.query('ROLLBACK');
    console.error('[MIGRATION] Error applying Harvey GDPR migration:', err);
    throw err;
  }
}

if (require.main === module) {
  migrateHarveyCompliance()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { migrateHarveyCompliance };
