# Backend Setup Guide

## 1. Supabase Setup

### Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your project URL and anon key from Settings > API

### Create Storage Bucket
1. Go to Storage in your Supabase dashboard
2. Create a new bucket named `factsheet-images`
3. Set it to **Public** (so images can be accessed via URL)
4. Configure CORS if needed

### Set Up Database
1. Go to SQL Editor in your Supabase dashboard
2. Run the SQL from `supabase/schema.sql` to create the `funds` table

### Environment Variables
Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
DATA_PARSER_API_URL=https://your-parser-api.com/parse
DATA_PARSER_API_KEY=your_parser_api_key_optional
```

## 2. Data Parser API Setup

### Configure Your Parser API
1. Set `DATA_PARSER_API_URL` to your parser API endpoint
2. If your API requires authentication, set `DATA_PARSER_API_KEY`
3. Update the `mapParserResponseToFundData` function in `app/api/process-factsheets/route.ts` to match your API's response structure

### Parser API Expected Request Format
The API will send a POST request with:
```json
{
  "image_url": "https://your-supabase-url.com/storage/v1/object/public/factsheet-images/..."
}
```

### Parser API Expected Response Format
Your parser API should return JSON in this format (adjust mapping function if different):
```json
{
  "fund_name": "Alpha Growth Fund",
  "asset_class": "Private Equity",
  "factsheet_date": "2024-12-15T00:00:00Z",
  "performance": {
    "ytd": 18.5,
    "year2024": 22.3,
    "year2023": 15.8,
    "year2022": -8.2,
    "since_inception": 16.4
  }
}
```

## 3. Testing

1. Start your dev server: `npm run dev`
2. Upload an image through the UI
3. Check Supabase Storage to see uploaded images
4. Check Supabase Database to see stored fund data

## Troubleshooting

- **Storage upload fails**: Make sure the bucket exists and is public
- **Parser API fails**: Check your API URL and response format
- **Database insert fails**: Make sure you've run the schema.sql file

