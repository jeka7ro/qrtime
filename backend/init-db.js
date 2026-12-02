const fs = require('fs');
const path = require('path');
const pool = require('./db');

async function runInitSql() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');
    await pool.query(sql);
    console.log('Database tables created successfully in qrtime schema (with qrp_ prefix).');
  } catch (err) {
    console.error('Error running init.sql:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

runInitSql();
