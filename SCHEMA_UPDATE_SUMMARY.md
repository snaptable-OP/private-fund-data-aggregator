# Schema Update Summary

## ✅ What's Been Updated

### 1. Database Schema (`supabase/schema-updated.sql`)
The Supabase table has been updated to match your parser API output:
- Removed: `asset_class`, `performance_ytd`, `performance_year2024`, `performance_year2023`, `performance_year2022`
- Added: `date_of_factsheet`, `performance_1_month`, `performance_3_month`, `performance_6_month`, `performance_1_year`, `performance_since_inception`

### 2. TypeScript Types (`types/fund.ts`)
- Updated `FundData` interface to match parser API schema
- Removed `assetClass` field
- Updated performance metrics to: `oneMonth`, `threeMonth`, `sixMonth`, `oneYear`, `sinceInception`
- Added `ParserAPIResponse` interface for type safety

### 3. API Route (`app/api/process-factsheets/route.ts`)
- Updated `mapParserResponseToFundData()` to map parser API response correctly
- Updated `storeFundData()` to save data with new column names
- Updated sample factsheets to use new schema

### 4. Frontend Dashboard (`components/funds/funds-dashboard.tsx`)
- Removed asset class filtering
- Updated table columns to show: Fund Name, Factsheet Date, 1 Month, 3 Month, 6 Month, 1 Year, Since Inception
- Updated sort options to match new performance metrics
- Updated summary statistics to show averages for new metrics

## 📋 Next Steps

### 1. Update Supabase Database
Run the SQL from `supabase/schema-updated.sql` in your Supabase SQL Editor:

```sql
-- This will drop and recreate the table with the new schema
DROP TABLE IF EXISTS funds CASCADE;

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

-- ... (rest of the SQL)
```

**⚠️ Warning:** This will delete existing data. If you have important data, export it first!

### 2. Test the Integration
1. Restart your dev server
2. Upload an image or use sample factsheets
3. Verify the dashboard displays the new performance metrics correctly

### 3. Configure Parser API
Update `.env.local` with your parser API URL:
```env
DATA_PARSER_API_URL=https://your-actual-parser-api.com/parse
```

## 🔄 Parser API Response Mapping

The API expects your parser to return JSON in this format:
```json
{
  "fund_name": "Alpha Growth Fund",
  "date_of_factsheet": "2024-12-15",
  "1_month_performance": 2.1,
  "3_month_performance": 5.8,
  "6_month_performance": 12.3,
  "1_year_performance": 18.5,
  "since_inception_performance": 16.4
}
```

The mapping function will automatically convert this to the `FundData` format used by the frontend.

