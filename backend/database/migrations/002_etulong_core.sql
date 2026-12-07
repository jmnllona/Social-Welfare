DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('DONOR', 'BENEFICIARY', 'ADMIN');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE donation_type AS ENUM ('CASH', 'FOOD', 'CLOTHES', 'SCHOOL_SUPPLIES');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE donation_status AS ENUM ('PENDING', 'RECEIVED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE request_type AS ENUM ('FOOD', 'CLOTHES', 'SCHOOL_SUPPLIES', 'FINANCIAL');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE request_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE users ADD COLUMN IF NOT EXISTS name VARCHAR(120);
ALTER TABLE users ADD COLUMN IF NOT EXISTS role user_role NOT NULL DEFAULT 'DONOR';
ALTER TABLE users ADD COLUMN IF NOT EXISTS contact_number VARCHAR(30);
ALTER TABLE users ADD COLUMN IF NOT EXISTS address TEXT;

CREATE TABLE IF NOT EXISTS donations (
  id UUID PRIMARY KEY,
  donor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type donation_type NOT NULL,
  amount NUMERIC(12, 2),
  item_name VARCHAR(160),
  quantity INTEGER,
  proof_file VARCHAR(255),
  status donation_status NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK ((type = 'CASH' AND amount > 0) OR (type <> 'CASH' AND item_name IS NOT NULL AND quantity > 0))
);

CREATE TABLE IF NOT EXISTS assistance_requests (
  id UUID PRIMARY KEY,
  beneficiary_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type request_type NOT NULL,
  reason TEXT NOT NULL,
  document_file VARCHAR(255),
  status request_status NOT NULL DEFAULT 'PENDING',
  admin_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS distributions (
  id UUID PRIMARY KEY,
  request_id UUID NOT NULL REFERENCES assistance_requests(id),
  donation_id UUID REFERENCES donations(id),
  amount NUMERIC(12, 2),
  quantity INTEGER,
  date_given DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (amount > 0 OR quantity > 0)
);

CREATE INDEX IF NOT EXISTS donations_donor_id_idx ON donations(donor_id);
CREATE INDEX IF NOT EXISTS requests_beneficiary_id_idx ON assistance_requests(beneficiary_id);
CREATE INDEX IF NOT EXISTS distributions_request_id_idx ON distributions(request_id);
