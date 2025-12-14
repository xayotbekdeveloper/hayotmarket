const express = require('express');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./db');
const cors = require('cors');
const fetch = require('node-fetch');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());


app.use(express.static(path.join(__dirname, '..')));


async function sendTelegramMessage(text){
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID; // can be numeric ID or @username (channel)
  if (!token || !chatId) return;
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  try{
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
    });
  }catch(e){
    console.error('Telegram send error', e);
  }
}

// Registration endpoint (existing)
app.post('/api/register', (req, res) => {
  const { fullname, storename, email, phone, password } = req.body || {};
  if (!fullname || !storename || !email || !password) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // basic email check
  const emailRe = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  if (!emailRe.test(email)) return res.status(400).json({ error: 'Invalid email' });
  if (password.length < 8) return res.status(400).json({ error: 'Password too short' });

  const passwordHash = bcrypt.hashSync(password, 10);
  const created = new Date().toISOString();

  const stmt = db.prepare(`INSERT INTO sellers (fullname, storename, email, phone, password_hash, created) VALUES (?,?,?,?,?,?)`);
  stmt.run([fullname, storename, email, phone || null, passwordHash, created], function (err) {
    if (err) {
      if (err.message && err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Email already registered' });
      }
      console.error('DB error:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    return res.status(201).json({ id: this.lastID, fullname, storename, email, created });
  });
  // sqlite3 Statement finalize not required here (node sqlite3 handles it)
});

// POST /api/orders - save incoming orders and notify via Telegram (if configured)
app.post('/api/orders', (req, res) => {
  const { name, phone, email, telegram_username, product, qty, price, address } = req.body || {};
  if (!product || !phone) return res.status(400).json({ error: 'product and phone are required' });

  const sql = `INSERT INTO orders (name, phone, email, telegram_username, product, qty, price, address) VALUES (?,?,?,?,?,?,?,?)`;
  db.run(sql, [name||'', phone||'', email||'', telegram_username||'', product, qty||1, price||'', address||''], function(err){
    if (err){
      console.error('orders insert error', err);
      return res.status(500).json({ error: 'Database error' });
    }
    const orderId = this.lastID;
    const message = `<b>Yangi buyurtma #${orderId}</b>\nMahsulot: ${product}\nMiqdor: ${qty||1}\nIsm: ${name||'-'}\nTel: ${phone}\nEmail: ${email||'-'}\nTelegram: ${telegram_username||'-'}\nManzil: ${address||'-'}\nVaqt: ${new Date().toLocaleString()}`;
    // notify (do not block response)
    sendTelegramMessage(message);
    return res.json({ ok: true, id: orderId });
  });
});

// GET /api/orders - list orders (consider protecting this route in production)
app.get('/api/orders', (req, res) => {
  const sql = `SELECT * FROM orders ORDER BY created_at DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(rows);
  });
});

app.get('/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Hayot Market server running on http://localhost:${PORT}`);
});
