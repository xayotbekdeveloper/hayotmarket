# Hayot Market — Python demo backend

This folder contains a small Flask demo backend that accepts registrations and stores them in a local SQLite database. It's intended for local testing only.

Important security notes
- This is a demo. Do NOT store raw card numbers in production unless you are PCI compliant.
- Prefer integrating with payment providers (Stripe, Braintree, Adyen, etc.) and store only tokens.
- The file `fernet.key` is created next to `crypto.py` and is used to encrypt card numbers locally for demo purposes. Keep it safe.

Quick start (Windows PowerShell)

```powershell
cd 'd:\Рабочий стол\market\server_py'
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

The API will listen on `http://localhost:5000/register` and expects JSON with fields:

- `fullname` (required)
- `storename` (required)
- `email` (required)
- `phone` (optional)
- `password` (required)
- `card_number` (optional) — if provided, the demo will store masked/last4 and an encrypted copy using Fernet.

Example request (curl):

```bash
curl -X POST http://localhost:5000/register \
  -H 'Content-Type: application/json' \
  -d '{"fullname":"Alice","storename":"A Shop","email":"a@b.com","password":"password123","card_number":"4242424242424242"}'
```
