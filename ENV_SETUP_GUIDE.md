# Environment Setup Guide

## 📚 Table of Contents
- [Quick Comparison](#-quick-comparison) - See differences at a glance
- [Local Supabase Setup](#option-1-use-local-supabase-recommended-for-development-) - Zero-config setup
- [Cloud Supabase Setup](#option-2-use-cloud-supabase-for-productiondeployment) - Production deployment
- [Switching Between Modes](#-switching-between-local-and-cloud-supabase) - Go back and forth easily
- [Verifying Setup](#verifying-your-setup) - Make sure it works
- [Troubleshooting](#troubleshooting) - Common issues and fixes
- [Quick Reference](#quick-reference-where-to-find-keys) - Where to find credentials

---

## Two Options: Local vs Cloud Supabase

### 🎯 Quick Decision Guide

**Use Local if you:**
- Are developing/testing the application
- Want to work offline
- Need to reset data frequently
- Want the fastest performance

**Use Cloud if you:**
- Are deploying to production
- Need persistent data across team members
- Want to share data between devices
- Need production-grade reliability

You can switch between them anytime! See [Switching Between Modes](#-switching-between-local-and-cloud-supabase).

---

### Option 1: Use Local Supabase (Recommended for Development) ✅

**No setup needed!** The project is configured to work out of the box with local Supabase.

Default values are built into `src/service/supabase.js`:
- Supabase URL: `http://127.0.0.1:54321`
- All keys are auto-configured for local development

**Just run:**
```bash
npx supabase start
npm run dev
```

---

## 📊 Quick Comparison

| Feature | Local Supabase | Cloud Supabase |
|---------|---------------|----------------|
| **Setup** | No config needed | Requires `.env.local` |
| **Internet** | Works offline | Requires internet |
| **URL** | `http://127.0.0.1:54321` | `https://your-project.supabase.co` |
| **Database** | Docker containers | Cloud-hosted |
| **Best For** | Development, testing | Production, deployment |
| **Data Persistence** | Resets easily | Persistent |
| **Cost** | Free | Free tier available |
| **Speed** | Very fast | Depends on network |

---

### Option 2: Use Cloud Supabase (For Production/Deployment)

If you want to connect to a cloud Supabase instance, follow these steps:

## Step 1: Get Your Cloud Supabase Credentials

### Method A: If You Already Have a Supabase Account

1. Go to [https://supabase.com](https://supabase.com) and sign in
2. Select your project (or create a new one)
3. Click **Settings** (⚙️ icon in the left sidebar)
4. Click **API** under Project Settings
5. Copy these values:

```
VITE_SUPABASE_URL: Found under "Project URL"
VITE_SUPABASE_ANON_KEY: Found under "Project API keys" → "anon/public"
VITE_SUPABASE_SERVICE_KEY: Found under "Project API keys" → "service_role" (⚠️ Keep secret!)
```

### Method B: Create a New Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click **"New Project"**
3. Fill in:
   - **Name**: VNEthics
   - **Database Password**: (create a strong password, save it!)
   - **Region**: Choose closest to you
4. Wait for project to initialize (~2 minutes)
5. Once ready, go to **Settings** → **API** to get your keys

## Step 2: Create `.env.local` File

In the project root directory (`Site/`), create a file named `.env.local`:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_SUPABASE_SERVICE_KEY=your_service_key_here
```

### Example (Your Cloud Project):

Based on your project ID `qcgkynncqksshfjtkyrj`, it would look like:

```env
VITE_SUPABASE_URL=https://qcgkynncqksshfjtkyrj.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0
VITE_SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU
```

**Note:** Replace with your actual keys from Step 1!

## Step 3: Set Up Cloud Database Schema

If using cloud Supabase, you need to run the database migrations:

### Option A: Using Supabase Dashboard (Recommended)

1. Go to your project dashboard
2. Click **SQL Editor** in the left sidebar
3. Create a new query
4. Open `supabase_schema.sql` in your project
5. Copy all contents and paste into SQL Editor
6. Click **Run** or press `Ctrl+Enter` (Windows) / `Cmd+Enter` (Mac)

### Option B: Using Supabase CLI

```bash
# Link to your cloud project
npx supabase link --project-ref qcgkynncqksshfjtkyrj

# Push migrations
npx supabase db push
```

## Step 4: Restart Your Development Server

```bash
# Stop current server (Ctrl+C)
# Then restart:
npm run dev
```

The app will now connect to your cloud Supabase instance instead of local.

---

## Security Best Practices

### ⚠️ Important Security Notes

1. **Never commit `.env.local` to Git!**
   - It's already in `.gitignore`
   - The `.env.local.example` file is safe to commit

2. **Keep Service Role Key Secret!**
   - The `service_role` key has admin access to your database
   - Never expose it in client-side code
   - Only use it in server-side operations

3. **Use Environment Variables**
   - For production deployments, use your hosting platform's environment variable settings
   - Don't hardcode keys in your code

---

## Verifying Your Setup

### Check Connection

1. Start your app: `npm run dev`
2. Open browser console (F12)
3. Look for: "Supabase connected successfully"
4. If you see errors, check:
   - Are your `.env.local` values correct?
   - Is your Supabase project active?
   - Did you run the database migrations?

### Test Local vs Cloud

You can easily switch between local and cloud:

**Use Local:**
- Delete or rename `.env.local`
- Restart dev server

**Use Cloud:**
- Ensure `.env.local` exists with correct values
- Restart dev server

---

## 🔄 Switching Between Local and Cloud Supabase

### From Local → Cloud Supabase

**Step 1:** Create `.env.local` file with your cloud credentials:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_SUPABASE_SERVICE_KEY=your_service_key_here
```

**Step 2:** Stop local Supabase (optional):
```bash
npx supabase stop
```

**Step 3:** Restart development server:
```bash
# Stop current server (Ctrl+C if running)
npm run dev
```

**Step 4:** Verify connection:
- Open browser console (F12)
- Look for: "Supabase connected successfully"
- Try accessing your app features

**Done!** Your app now uses cloud Supabase.

---

### From Cloud → Local Supabase

**Step 1:** Stop/remove your `.env.local` file:
```bash
# Option A: Rename it (keeps backup)
mv .env.local .env.local.backup

# Option B: Delete it
Remove-Item .env.local
```

**Step 2:** Start local Supabase:
```bash
npx supabase start
```

**Step 3:** Restart development server:
```bash
# Stop current server (Ctrl+C if running)
npm run dev
```

**Step 4:** Verify connection:
- Open browser console (F12)
- Look for: "Supabase connected successfully"
- Access Supabase Studio at http://127.0.0.1:54323

**Done!** Your app now uses local Supabase.

---

### Quick Switch Commands Reference

**To Cloud:**
```bash
# Ensure .env.local exists with cloud credentials
npm run dev
```

**To Local:**
```bash
# Remove .env.local
Remove-Item .env.local

# Start local Supabase
npx supabase start

# Start app
npm run dev
```

**Check Current Mode:**
```bash
# Check if .env.local exists
Test-Path .env.local

# If TRUE = Cloud mode, FALSE = Local mode
```

---

## Troubleshooting

### "Invalid API key" Error
- Double-check your keys are copied correctly
- Ensure no extra spaces or line breaks
- Verify keys in Supabase dashboard

### "Failed to connect" Error
- Check your Supabase URL is correct
- Verify project is active (not paused)
- Check your internet connection

### "Relation does not exist" Error
- You need to run database migrations
- Go to SQL Editor in Supabase dashboard
- Run `supabase_schema.sql`

---

## Quick Reference: Where to Find Keys

### Supabase Dashboard Navigation:
```
Dashboard → [Your Project] → Settings ⚙️ → API
```

### Key Locations:
- **URL**: Top section "Project URL"
- **anon key**: "Project API keys" → "anon/public" key
- **service_role key**: "Project API keys" → "service_role" key (Click "Reveal")

### File Locations:
- Local setup: `src/service/supabase.js` (default values)
- Cloud setup: `.env.local` (your credentials)
- Example file: `.env.local.example` (template)

---

## Need Help?

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Dashboard](https://app.supabase.com)
- Check `QUICK_START.md` for basic setup
- Check `README_LOCAL_SUPABASE.md` for local setup details

