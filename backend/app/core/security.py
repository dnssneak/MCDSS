"""Password hashing (bcrypt, as the SRDS requires) and the password rules."""

import re

import bcrypt

MAX_PASSWORD_BYTES = 72  # bcrypt cannot hash anything longer

# Must match frontend/src/lib/passwordRules.js.
PASSWORD_RULES = (r".{10,}", r"(?=.*[a-z]).*[A-Z]", r"[0-9]", r"[^A-Za-z0-9\s]")

# Checked when the email is unknown, so the reply takes as long as it does for a real account.
DUMMY_HASH = bcrypt.hashpw(b"unknown account", bcrypt.gensalt()).decode()


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, password_hash: str) -> bool:
    encoded = password.encode()
    return len(encoded) <= MAX_PASSWORD_BYTES and bcrypt.checkpw(encoded, password_hash.encode())


def check_password_rules(password: str) -> str:
    if len(password.encode()) > MAX_PASSWORD_BYTES:
        raise ValueError("Use a shorter password.")
    if not all(re.search(rule, password, re.DOTALL) for rule in PASSWORD_RULES):
        raise ValueError("Your password does not meet every rule.")
    return password
