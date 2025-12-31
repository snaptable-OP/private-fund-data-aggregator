# Vercel Deployment Guide

## Quick Start - Deploy to Production

### Option 1: Deploy via Vercel Dashboard (Recommended for First Time)

1. **Push your code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Go to Vercel:**
   - Visit [vercel.com](https://vercel.com)
   - Sign up/Login with GitHub
   - Click "Add New Project"
   - Import your GitHub repository

3. **Configure Project:**
   - Framework Preset: **Next.js** (auto-detected)
   - Root Directory: `./` (leave as default)
   - Build Command: `npm run build` (auto-detected)
   - Output Directory: `.next` (auto-detected)

4. **Add Environment Variables:**
   Click "Environment Variables" and add:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key
   - `DATA_PARSER_API_URL` = your parser API URL
   - `DATA_PARSER_API_KEY` = your parser API key

5. **Deploy:**
   - Click "Deploy"
   - Wait for build to complete
   - Your app will be live at `your-project.vercel.app`

### Option 2: Deploy via Vercel CLI

1. **Install Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Login:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel
   ```
   - Follow the prompts
   - When asked, link to existing project or create new

4. **Deploy to Production:**
   ```bash
   vercel --prod
   ```

## Setting Up Dev and Production Environments

### Recommended Setup: Two Vercel Projects

**Best Practice:** Create two separate Vercel projects:
- **Development Project:** `your-app-dev.vercel.app`
- **Production Project:** `your-app.vercel.app` or custom domain

### Method 1: Two Separate Projects (Recommended)

1. **Create Development Project:**
   - Deploy from `main` branch → Development project
   - Use dev environment variables (can use same Supabase for testing)

2. **Create Production Project:**
   - Deploy from `main` branch → Production project
   - Use production environment variables
   - Connect custom domain if needed

### Method 2: One Project with Branch-based Deployments

1. **Create One Project:**
   - Connect your GitHub repo
   - Production: Deploy from `main` branch
   - Preview: Deploy from other branches (like `dev`)

2. **Set Environment Variables per Branch:**
   - In Vercel Dashboard → Settings → Environment Variables
   - Add variables for:
     - **Production** (main branch)
     - **Preview** (other branches)
     - **Development** (local)

## Continuous Deployment

### Automatic Deployments

Once connected to GitHub:
- **Every push to `main`** → Auto-deploys to production
- **Every push to other branches** → Creates preview deployment
- **Pull Requests** → Creates preview deployment for review

### Manual Deployments

```bash
# Deploy to preview
vercel

# Deploy to production
vercel --prod
```

## Environment Variables Setup

### In Vercel Dashboard:

1. Go to your project → **Settings** → **Environment Variables**
2. Add each variable for the right environment:

| Variable | Production | Preview | Development |
|----------|-----------|---------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | ✅ | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | ✅ | ✅ |
| `DATA_PARSER_API_URL` | ✅ | ✅ | ✅ |
| `DATA_PARSER_API_KEY` | ✅ | ✅ | ✅ |

**Note:** You can use the same values for all environments, or different ones for dev/prod.

## Recommended Workflow

### Development Workflow:

1. **Local Development:**
   - Work on features locally
   - Test with `npm run dev`
   - Uses `.env.local` for environment variables

2. **Push to GitHub:**
   - Create feature branch: `git checkout -b feature/new-feature`
   - Push: `git push origin feature/new-feature`
   - Vercel creates preview deployment automatically

3. **Merge to Main:**
   - Create Pull Request
   - Review preview deployment
   - Merge to `main`
   - Auto-deploys to production

### Production Updates:

- Every merge to `main` automatically deploys to production
- Or manually: `vercel --prod`

## Important Notes

1. **Never commit `.env.local`** - It's already in `.gitignore`
2. **Always set environment variables in Vercel Dashboard**
3. **Test preview deployments before merging to main**
4. **Use the same Supabase project** for both dev and prod (or separate ones if preferred)

## Troubleshooting

### Build Fails:
- Check build logs in Vercel Dashboard
- Ensure all environment variables are set
- Check that `package.json` has correct build scripts

### Environment Variables Not Working:
- Make sure variables are set in Vercel Dashboard
- Redeploy after adding new variables
- Check variable names match exactly (case-sensitive)

### Database/Storage Issues:
- Ensure Supabase allows connections from Vercel domain
- Check Supabase RLS policies allow public access
- Verify storage bucket is public

