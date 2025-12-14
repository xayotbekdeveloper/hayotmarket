const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, 'hayot.db');

const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS sellers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fullname TEXT NOT NULL,
      storename TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      password_hash TEXT NOT NULL,
      created TEXT NOT NULL
    )
  `);

  // orders table: store incoming site orders
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      phone TEXT,
      email TEXT,
      product TEXT NOT NULL,
      qty INTEGER DEFAULT 1,
      price TEXT,
      address TEXT,
      status TEXT DEFAULT 'new',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Ensure telegram_username column exists (for storing buyer's Telegram username)
  db.all("PRAGMA table_info(orders)", (err, cols) => {
    if (err) return console.error('PRAGMA error', err);
    const exists = cols && cols.some(c => c.name === 'telegram_username');
    if (!exists) {
      db.run("ALTER TABLE orders ADD COLUMN telegram_username TEXT", (e) => {
        if (e) console.error('Failed to add telegram_username column', e);
        else console.log('Added telegram_username column to orders table');
      });
    }
  });
});

module.exports = db;
