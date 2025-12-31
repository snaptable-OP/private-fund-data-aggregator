# Troubleshooting "Failed to process factsheets"

## Common Issues and Solutions

### 1. Supabase Storage Bucket Not Created
**Error:** "Failed to upload image: Bucket not found" or similar

**Solution:**
1. Go to Supabase Dashboard → Storage
2. Click "New bucket"
3. Name it: `factsheet-images`
4. Set it to **Public**
5. Click "Create bucket"

### 2. Parser API Error
**Error:** "Parser API error: 400/401/500" or similar

**Check:**
- Is the API URL correct? (Check `.env.local`)
- Is the API key correct? (Check `.env.local`)
- Does the image URL from Supabase work? (Try opening it in a browser)

### 3. Parser API Response Format
**Error:** Data appears but fields are missing

**Check:**
- Open browser console (F12) → Network tab
- Look at the API response
- Verify it matches the expected schema:
  ```json
  {
    "fund_name": "...",
    "date_of_factsheet": "...",
    "1_month_performance": ...,
    "3_month_performance": ...,
    "6_month_performance": ...,
    "1_year_performance": ...,
    "since_inception_performance": ...
  }
  ```

### 4. Database Schema Mismatch
**Error:** "Error storing fund data" in console

**Solution:**
- Make sure you ran the updated SQL schema in Supabase
- Check that all columns exist in the `funds` table

### 5. Environment Variables Not Loaded
**Error:** "DATA_PARSER_API_URL environment variable is not set"

**Solution:**
- Restart the dev server after updating `.env.local`
- Verify `.env.local` has all required variables

## How to Debug

1. **Check Browser Console:**
   - Open DevTools (F12)
   - Look at Console and Network tabs
   - Find the error message

2. **Check Terminal/Server Logs:**
   - Look at the terminal where `npm run dev` is running
   - The new logging will show:
     - When image upload starts
     - Image URL after upload
     - Parser API response
     - Any errors

3. **Test Each Step:**
   - Try uploading a small test image
   - Check if it appears in Supabase Storage
   - Check if the parser API is called
   - Check if data appears in the database

## Quick Test

Try using the "Load All Samples" button first - this bypasses the upload/parser steps and should work if the database is set up correctly.

