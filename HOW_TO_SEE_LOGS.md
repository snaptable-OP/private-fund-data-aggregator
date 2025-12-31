# How to See Logs and Debug Issues

## What is a Terminal?

A **terminal** (also called "command line" or "console") is a text-based window where you can see what your application is doing behind the scenes. It's like a logbook that shows messages, errors, and what's happening.

## Where to Find the Terminal in Cursor

1. **Look at the bottom of your Cursor window** - there should be a panel at the bottom
2. **If you don't see it:**
   - Look for a tab that says "Terminal" or "Output" at the bottom
   - Or press `` Ctrl + ` `` (backtick key, usually above Tab) to toggle the terminal
   - Or go to: **View → Terminal** in the menu

## What You Should See

When you run `npm run dev`, you should see:
- A terminal window at the bottom of Cursor
- Text that says something like "Ready" or "Local: http://localhost:3000"
- When you upload a file, you should see new messages appear

## If You Don't See the Terminal

1. **In Cursor:**
   - Look for a panel at the bottom of the screen
   - Click on any tab that says "Terminal", "Output", or "Problems"
   - If nothing is there, press `` Ctrl + ` `` to open it

2. **Alternative - Check Browser Console:**
   - Open your browser (where you see the website)
   - Press `F12` on your keyboard (or right-click → "Inspect")
   - Click on the "Console" tab
   - You'll see error messages there too

## What to Look For

When you upload an image, you should see messages like:
- "🚀 API Route called"
- "Processing X file(s)..."
- "Uploading [filename] to Supabase Storage..."
- Any error messages in red

## Still Can't Find It?

Take a screenshot of your Cursor window and I can help you locate it!

