CREATE TABLE IF NOT EXISTS native_accounts (identity TEXT PRIMARY KEY NOT NULL, username TEXT UNIQUE NOT NULL, access_hash TEXT NOT NULL, credential_id TEXT UNIQUE, public_key TEXT, counter INTEGER NOT NULL DEFAULT 0, device_type TEXT, backed_up INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS native_auth_attempts (token_hash TEXT PRIMARY KEY NOT NULL, kind TEXT NOT NULL, username TEXT, identity TEXT, challenge TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS native_auth_attempts_expiry ON native_auth_attempts(expires);
CREATE TABLE IF NOT EXISTS native_auth_rate (bucket TEXT PRIMARY KEY NOT NULL, count INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS native_auth_rate_expiry ON native_auth_rate(expires);
CREATE TABLE IF NOT EXISTS account_progress (identity TEXT PRIMARY KEY NOT NULL, progress TEXT NOT NULL, updated INTEGER NOT NULL);
