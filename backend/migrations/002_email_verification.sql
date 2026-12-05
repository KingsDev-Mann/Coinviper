-- Email confirmation fields. Tokens must be generated, hashed, and consumed by
-- the backend; the browser demo flow is only a temporary showcase fallback.

ALTER TABLE users
  ADD COLUMN email_verified_at DATETIME NULL AFTER email,
  ADD COLUMN verification_token_hash CHAR(64) NULL AFTER email_verified_at,
  ADD COLUMN verification_expires_at DATETIME NULL AFTER verification_token_hash;

CREATE INDEX idx_users_verification_token ON users (verification_token_hash);
