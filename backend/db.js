const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const connStr = process.env.DATABASE_URL || '';
const useSsl = connStr.includes('supabase.com') || connStr.includes('neon.tech') || process.env.NODE_ENV === 'production';

const pool = new Pool({
  connectionString: connStr,
  options: '-c search_path=qrtime,extensions',
  ssl: useSsl ? { rejectUnauthorized: false } : undefined,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  keepAlive: true,
});

pool.on('error', (err, client) => {
  console.error('Unexpected error on idle client', err);
});

module.exports = pool;
