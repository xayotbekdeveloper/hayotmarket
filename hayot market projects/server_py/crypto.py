"""
Simple Fernet-based encryption utilities for demo purposes.

WARNING: This is only suitable for demonstration and local testing.
Storing raw card numbers requires strict PCI compliance in production —
do NOT use this in a production environment without proper security reviews.
"""
from cryptography.fernet import Fernet
from pathlib import Path

KEY_PATH = Path(__file__).with_name('fernet.key')


def load_or_create_key():
    if KEY_PATH.exists():
        return KEY_PATH.read_bytes()
    key = Fernet.generate_key()
    KEY_PATH.write_bytes(key)
    return key


_KEY = load_or_create_key()
_F = Fernet(_KEY)


def encrypt_card(plain_text: str) -> str:
    """Encrypt a card number and return url-safe base64 bytes as string."""
    if plain_text is None:
        return None
    return _F.encrypt(plain_text.encode()).decode()


def decrypt_card(token: str) -> str:
    if token is None:
        return None
    return _F.decrypt(token.encode()).decode()
