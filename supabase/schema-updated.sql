-- Updated schema to match parser API output
-- Run this in Supabase SQL Editor to update your existing table

-- Step 1: Drop the old table (this will delete existing data - backup if needed!)
DROP TABLE IF EXISTS funds CASCADE;

-- Step 2: Create new table with parser API schema
CREATE TABLE funds (
  id TEXT PRIMARY KEY,
  fund_name TEXT NOT NULL,
  date_of_factsheet TEXT NOT NULL,
  performance_1_month NUMERIC,
  performance_3_month NUMERIC,
  performance_6_month NUMERIC,
  performance_1_year NUMERIC,
  performance_since_inception NUMERIC,
  source_file TEXT NOT NULL,
  image_url TEXT NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Step 3: Create indexes
CREATE INDEX idx_funds_fund_name ON funds(fund_name);
CREATE INDEX idx_funds_date_of_factsheet ON funds(date_of_factsheet DESC);

-- Step 4: Enable Row Level Security
ALTER TABLE funds ENABLE ROW LEVEL SECURITY;

-- Step 5: Create RLS policy
DROP POLICY IF EXISTS "Allow all operations on funds" ON funds;

CREATE POLICY "Allow all operations on funds" ON funds
  FOR ALL
  USING (true)
  WITH CHECK (true);

