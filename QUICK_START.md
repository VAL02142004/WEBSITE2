# Quick Start Guide

## 🚀 TL;DR - Get Running in 30 Seconds

```bash
# 1. Ensure Docker Desktop is running
# 2. Start Supabase (if not already running)
npx supabase start

# 3. Start the app
npm run dev

# 4. Open browser: http://localhost:5173
```

---

## Prerequisites ✅
- ✅ Node.js v22.12.0+ (already installed!)
- ✅ Docker Desktop (required for local Supabase)
- ✅ npm (comes with Node.js)

## One-Time Initial Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Local Supabase
```bash
npx supabase start
```

**First time setup:** Downloads Docker images (~5-10 min). Subsequent starts are much faster.

Expected output:
```
API URL: http://127.0.0.1:54321
Studio URL: http://127.0.0.1:54323
Database URL: postgresql://postgres:postgres@127.0.0.1:54322/postgres
supabase local development setup is running.
```

---

## Daily Usage

### Starting the Project (Two Ways)

**Option 1: Simple Start (if Supabase already running)**
```bash
npm run dev
```

**Option 2: Fresh Start**
```bash
# Terminal 1: Start Supabase
npx supabase start

# Terminal 2: Start dev server
npm run dev
```

### Stopping the Project
```bash
# Stop dev server: Press Ctrl+C in terminal

# Stop Supabase (optional - can leave running)
npx supabase stop
```

### ⚠️ Important Notes

**Docker must be running!** Before starting, ensure Docker Desktop is running:
- Windows: Start Docker Desktop from Start menu
- Check with: `docker ps` (should show containers)

---

## Environment Setup

### ✅ Zero Configuration Required!
The project works **out of the box** with default local Supabase settings built-in. No `.env` file needed!

**Default configuration** (in `src/service/supabase.js`):
```javascript
Supabase URL: http://127.0.0.1:54321
Database: postgresql://postgres:postgres@127.0.0.1:54322/postgres
Studio: http://127.0.0.1:54323
All keys: Auto-configured for local development
```

### 🔧 Using Cloud Supabase (Optional)
If you want to connect to a cloud instance instead, create `.env.local`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_SUPABASE_SERVICE_KEY=your_service_key_here
```

**📍 Where to get these keys?** See `ENV_SETUP_GUIDE.md` for detailed instructions on how to get your Supabase credentials from the dashboard.

---

## Useful Commands

### Switching Between Local and Cloud Supabase
```bash
# Check current mode (TRUE = Cloud, FALSE = Local)
Test-Path .env.local

# Switch to Local: Remove .env.local and start Supabase
Remove-Item .env.local
npx supabase start

# Switch to Cloud: Create .env.local with credentials
# (See ENV_SETUP_GUIDE.md for details)
```

### Supabase Management
```bash
# Check Supabase status
npx supabase status

# View logs
npx supabase logs

# Reset database (applies all migrations)
npx supabase db reset

# Access Supabase Studio (database UI)
# Open: http://127.0.0.1:54323
```

### Development Commands
```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

---

## Access Points

| Service | URL |
|---------|-----|
| **Application** | http://localhost:5173 |
| **Supabase Studio** | http://127.0.0.1:54323 |
| **Supabase API** | http://127.0.0.1:54321 |
| **Postgres Database** | postgresql://postgres:postgres@127.0.0.1:54322/postgres |

---

## Troubleshooting

### "Docker not running" / "Cannot connect to docker daemon"
**Solution:** Start Docker Desktop first, then retry:
```bash
# Wait for Docker to fully start, then:
npx supabase start
```

### "Port already in use"
```bash
# Stop any existing Supabase instances
npx supabase stop

# Wait a few seconds, then start fresh
npx supabase start
```

### "Cannot connect to database"
1. Check Docker: `docker ps` (should show 9 containers)
2. Check Supabase: `npx supabase status`
3. If not running: `npx supabase start`
4. Check browser console (F12) for errors

### Dependencies issues
```bash
# Clean install
Remove-Item -Recurse -Force node_modules, package-lock.json -ErrorAction SilentlyContinue
npm install
```

### Database issues / Reset everything
```bash
# Stop Supabase
npx supabase stop

# Reset database (clears all data, reapplies migrations)
npx supabase db reset
```

### Supabase CLI errors
```bash
# Check your Supabase installation
npx supabase --version

# If issues persist, reinstall:
npm install -g supabase
```

---

## Next Steps

1. ✅ Run `npm install` (if not already done)
2. ✅ Run `npx supabase start` (if not already running)
3. ✅ Run `npm run dev`
4. 🎉 Open http://localhost:5173 in your browser

The application should now be running and you can:
- Add and manage students
- Track progress
- Create scenarios
- View analytics

---

## Need Help?

- Check browser console (F12) for errors
- View Supabase Studio at http://127.0.0.1:54323
- Check `README.md` for detailed documentation
- Check `ENV_SETUP_GUIDE.md` for environment variable setup
- Check `README_LOCAL_SUPABASE.md` for Supabase setup details
- Check `README_DATABASE_SETUP.md` for database schema info

