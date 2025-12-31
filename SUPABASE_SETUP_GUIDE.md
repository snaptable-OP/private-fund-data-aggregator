# Supabase Setup Guide - Step by Step

## Common Issues and Solutions

### Issue: "Error running SQL" or "Policy already exists"

If you get an error, try these solutions:

## Solution 1: Run the Complete SQL (Recommended)

1. Go to **SQL Editor** in your Supabase dashboard
2. Click **"New query"**
3. Copy and paste the entire contents of `supabase/schema.sql`
4. Click **"Run"** (or press Cmd/Ctrl + Enter)
5. You should see "Success. No rows returned"

### If you get an error about the policy existing:
- The updated `schema.sql` now includes `DROP POLICY IF EXISTS` which should handle this
- If it still fails, try Solution 2 below

## Solution 2: Run Step-by-Step (If Solution 1 Fails)

1. Go to **SQL Editor** in Supabase
2. Run each section from `supabase/schema-step-by-step.sql` **one at a time**:

   **First, run Step 1** (create table):
   ```sql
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
   ```

   **Then run Step 2** (create indexes):
   ```sql
   CREATE INDEX IF NOT EXISTS idx_funds_fund_name ON funds(fund_name);
   CREATE INDEX IF NOT EXISTS idx_funds_asset_class ON funds(asset_class);
   CREATE INDEX IF NOT EXISTS idx_funds_factsheet_date ON funds(factsheet_date DESC);
   ```

   **Then run Step 3** (enable RLS):
   ```sql
   ALTER TABLE funds ENABLE ROW LEVEL SECURITY;
   ```

   **Finally run Step 4** (create policy):
   ```sql
   DROP POLICY IF EXISTS "Allow all operations on funds" ON funds;
   
   CREATE POLICY "Allow all operations on funds" ON funds
     FOR ALL
     USING (true)
     WITH CHECK (true);
   ```

## Solution 3: Check if Table Already Exists

1. Go to **Table Editor** in Supabase
2. Check if you see a `funds` table
3. If it exists but is missing columns, you can:
   - Drop it: `DROP TABLE funds CASCADE;` (then run schema.sql again)
   - Or manually add missing columns

## Verify It Worked

After running the SQL:

1. Go to **Table Editor** in Supabase
2. You should see a `funds` table
3. Click on it to see the columns:
   - id
   - fund_name
   - asset_class
   - factsheet_date
   - performance_ytd
   - performance_year2024
   - performance_year2023
   - performance_year2022
   - performance_since_inception
   - source_file
   - image_url
   - processed_at
   - created_at
   - updated_at

## Still Having Issues?

**Share the exact error message** you're seeing and I can help troubleshoot!

Common error messages:
- "relation already exists" → Table already created, that's okay!
- "policy already exists" → Run the DROP POLICY command first
- "syntax error" → Check for typos or missing semicolons

