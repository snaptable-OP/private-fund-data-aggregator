-- ============================================
-- STEP-BY-STEP SQL SETUP FOR SUPABASE
-- Run each section separately if needed
-- ============================================

-- ============================================
-- STEP 1: Create the funds table
-- ============================================
CREATE TABLE IF NOT EXISTS funds (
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

-- ============================================
-- STEP 2: Create indexes (run after table is created)
-- ============================================
CREATE INDEX IF NOT EXISTS idx_funds_fund_name ON funds(fund_name);
CREATE INDEX IF NOT EXISTS idx_funds_asset_class ON funds(asset_class);
CREATE INDEX IF NOT EXISTS idx_funds_factsheet_date ON funds(factsheet_date DESC);

-- ============================================
-- STEP 3: Enable Row Level Security
-- ============================================
ALTER TABLE funds ENABLE ROW LEVEL SECURITY;

-- ============================================
-- STEP 4: Create RLS policy
-- ============================================
DROP POLICY IF EXISTS "Allow all operations on funds" ON funds;

CREATE POLICY "Allow all operations on funds" ON funds
  FOR ALL
  USING (true)
  WITH CHECK (true);

