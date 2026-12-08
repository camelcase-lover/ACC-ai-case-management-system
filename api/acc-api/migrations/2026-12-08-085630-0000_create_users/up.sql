-- Your SQL goes here
CREATE TYPE user_roles AS ENUM('user', 'admin', 'officer');
CREATE TABLE users(
  user_id UUID PRIMARY KEY DEFAULT uuidv7(),
  phone VARCHAR(13) NOT NULL UNIQUE,
  role user_roles NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE otps(
  id UUID PRIMARY KEY DEFAULT uuidv7(),
  user_id UUID NOT NULL,
  otp_hash VARCHAR(100) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attemps SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT fk_otps_user_id
  FOREIGN KEY (user_id)
  REFERENCES users(user_id)
  ON DELETE CASCADE
);
