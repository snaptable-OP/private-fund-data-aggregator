-- Step 1: Create funds table (drop if exists to start fresh)
DROP TABLE IF EXISTS funds CASCADE;

CREATE TABLE funds (
  id TEXT PRIMARY KEY,
  fund_name TEXT NOT NULL,
  asset_class TEXT NOT NULL,
  factsheet_date TIMESTAMPTZ NOT NULL,
  performance_ytd NUMERIC,
  performance_year2024 NUMERIC,
  performance_year2023 NUMERIC,
  performance_year2022 NUMERIC,
  performance_since_inception NUMERIC,
  source_file TEXT NOT NULL,
  image_url TEXT NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Step 2: Create indexes for faster queries
CREATE INDEX idx_funds_fund_name ON funds(fund_name);
CREATE INDEX idx_funds_asset_class ON funds(asset_class);
CREATE INDEX idx_funds_factsheet_date ON funds(factsheet_date DESC);

-- Step 3: Enable Row Level Security (RLS)
ALTER TABLE funds ENABLE ROW LEVEL SECURITY;

-- Step 4: Drop existing policy if it exists, then create new one
DROP POLICY IF EXISTS "Allow all operations on funds" ON funds;

CREATE POLICY "Allow all operations on funds" ON funds
  FOR ALL
  USING (true)
  WITH CHECK (true);

