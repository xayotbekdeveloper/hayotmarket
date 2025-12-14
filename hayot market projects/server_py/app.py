"""
Simple Flask API to accept registrations and persist to SQLite.

This demo stores:
- hashed passwords (bcrypt)
- phone number
- card_last4 and masked card for display
- optionally an encrypted full card stored with Fernet (local key)

SECURITY NOTES:
- Never store raw card numbers in production unless you are PCI compliant.
- Prefer using a payment provider (Stripe, Adyen, etc.) and store only tokens.
"""
from flask import Flask, request, jsonify
from datetime import datetime
import re
import bcrypt
from db import get_db_connection, init_db
from crypto import encrypt_card


app = Flask(__name__)


def basic_email_ok(email: str) -> bool:
    return bool(re.match(r'^[^@\s]+@[^@\s]+\.[^@\s]+$', email))


@app.before_first_request
def setup():
    init_db()


@app.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    fullname = (data.get('fullname') or '').strip()
    storename = (data.get('storename') or '').strip()
    email = (data.get('email') or '').strip().lower()
    phone = (data.get('phone') or '').strip()
    password = data.get('password') or ''
    card_number = (data.get('card_number') or '').strip().replace(' ', '')

    if not (fullname and storename and email and password):
        return jsonify({'error': 'Missing required fields'}), 400
    if not basic_email_ok(email):
        return jsonify({'error': 'Invalid email'}), 400
    if len(password) < 8:
        return jsonify({'error': 'Password too short'}), 400

    # card handling (demo): do not store raw card unless you understand PCI
    card_last4 = None
    card_masked = None
    card_encrypted = None
    if card_number:
        if not card_number.isdigit() or len(card_number) < 12:
            return jsonify({'error': 'Invalid card number'}), 400
        card_last4 = card_number[-4:]
        card_masked = ('*' * max(0, len(card_number) - 4)) + card_last4
        # encrypt full card locally (DEMO ONLY)
        try:
            card_encrypted = encrypt_card(card_number)
        except Exception:
            card_encrypted = None

    pw_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

    conn = get_db_connection()
    cur = conn.cursor()
    try:
        cur.execute(
            '''INSERT INTO sellers_py (fullname, storename, email, phone, password_hash, card_last4, card_masked, card_encrypted, created)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''',
            (fullname, storename, email, phone or None, pw_hash, card_last4, card_masked, card_encrypted, datetime.utcnow().isoformat())
        )
        conn.commit()
        new_id = cur.lastrowid
    except Exception as e:
        conn.close()
        if 'UNIQUE' in str(e).upper():
            return jsonify({'error': 'Email already registered'}), 409
        return jsonify({'error': 'Database error'}), 500
    conn.close()

    return jsonify({'id': new_id, 'fullname': fullname, 'storename': storename, 'email': email}), 201


if __name__ == '__main__':
  
    app.run(host='0.0.0.0', port=5000, debug=True)
