# Database Schema Comparison

## 🎯 TL;DR - Quick Answer

**Question:** Is `supabase_schema.sql` the complete schema compared to local migrations?

**Answer:** **NO!** `supabase_schema.sql` is **OUTDATED and INCOMPLETE**. The local `/supabase/migrations/` folder has the **complete, up-to-date schema** with all 12+ tables.

**Recommendation:** For cloud deployment, always use:
```bash
npx supabase db push
```
Not the manual schema file!

---

## Key Difference: Manual vs Automated Setup

### 📄 `supabase_schema.sql` - One-Time Manual Setup (Cloud Supabase)

**Purpose:** Manual SQL script for cloud Supabase projects

**How it works:**
- Single SQL file containing the complete database schema
- Designed to be run **once** in the Supabase dashboard
- Used for **cloud/hosted** Supabase projects
- You manually copy/paste the SQL into Supabase SQL Editor

**When to use:**
- Setting up a **cloud Supabase project** for the first time
- Deploying to production
- Connecting to hosted database

**File contents:**
- Creates all tables (`students`, `classes`, `scenarios`, `student_progress`, `user_profiles`, etc.)
- Sets up views and analytics
- Includes RLS policies
- Inserts sample data
- Everything in one file

**Usage:**
```
1. Go to https://supabase.com
2. Open your project's SQL Editor
3. Paste entire supabase_schema.sql
4. Click Run
5. Done!
```

---

### 📁 `/supabase` Folder - Automated Setup (Local Supabase)

**Purpose:** Automated, version-controlled database setup for local development

**How it works:**
- Organized collection of migration files
- Automatically applied when you run `npx supabase start`
- Tracked by Supabase CLI
- Maintains migration history
- Can be synced with cloud projects

**Structure:**
```
supabase/
├── config.toml              # Local Supabase configuration
├── migrations/              # Sequential migration files
│   ├── 20240101000001_initial_schema.sql
│   ├── 20240101000002_fix_user_profiles_rls.sql
│   ├── 20240101000003_fix_progress_tracking_schema.sql
│   ├── 20240101000004_update_scenarios_schema.sql
│   ├── 20240101000005_create_settings_tables.sql
│   └── 20240101000006_create_ethical_features_tables.sql
├── seed.sql                 # Sample data for local development
└── seed_ethical_features.sql # Additional seed data
```

**When to use:**
- **Local development** with Docker
- **Testing** changes before deploying
- **Team collaboration** (everyone gets same schema)
- **Version control** of database changes

**Files explained:**

#### `config.toml`
Configuration file for local Supabase instance:
- Ports, database settings
- API configuration
- Studio settings

#### `migrations/` Folder
Sequential migration files applied in order:
- **Timestamps** (e.g., `20240101000001_`) show order
- Each file represents a schema change
- Automatically applied when you run `npx supabase db reset`
- Allows **version control** of database changes

#### `seed.sql` & `seed_ethical_features.sql`
Sample data for local testing:
- Inserts test classes, scenarios, analytics
- Only runs in local development
- Not applied to cloud by default

**Usage:**
```bash
# Start local Supabase (automatically applies all migrations)
npx supabase start

# Reset database (reapplies all migrations)
npx supabase db reset

# Create new migration after schema changes
npx supabase migration new your_migration_name

# Push local migrations to cloud
npx supabase db push
```

---

## ⚠️ Important: Schema Completeness

**The local `/supabase` migrations are MORE COMPLETE than `supabase_schema.sql`!**

### Tables in Local Migrations (But NOT in cloud schema):
- ✅ `user_profiles` - VNEthics game user profiles
- ✅ `save_games` - Game save states
- ✅ `game_progress` - Detailed game analytics  
- ✅ `scenario_analytics` - Scenario statistics
- ✅ `profiles` - Teacher profiles
- ✅ `user_preferences` - User settings
- ✅ `user_notifications` - Notification preferences
- ✅ `ethical_lessons` - Ethical learning content
- ✅ `reflection_questions` - Standardized prompts
- ✅ `student_reflections` - Student responses
- ✅ `scenario_replays` - Replay analytics
- ✅ `lesson_progress` - Lesson completion tracking

### Tables in Cloud Schema (May be older):
- ⚠️ Basic tables: `students`, `classes`, `scenarios`, `student_progress`
- ⚠️ Missing VNEthics game tables
- ⚠️ Missing Settings tables
- ⚠️ Missing Ethical Features tables

### Recommendation:
**For cloud deployment, use the CLI to push local migrations** instead of the manual schema file!

---

## 📊 Comparison Table

| Feature | `supabase_schema.sql` | `/supabase` Folder |
|---------|----------------------|-------------------|
| **Purpose** | Manual cloud setup | Automated local setup |
| **Target** | Cloud Supabase | Local Supabase (Docker) |
| **Execution** | Copy/paste in dashboard | Automatic via CLI |
| **File Count** | 1 monolithic file | Multiple migration files |
| **Version Control** | Not tracked | Git-tracked |
| **Migration History** | Manual | Automatic |
| **Update Method** | Replace entire file | Add new migration |
| **Team Collaboration** | Manual sync | Automatic via Git |
| **Best For** | Production deployment | Development/testing |
| **When Changed** | When schema changes | Add new migration file |
| **Rollback** | Manual | Automatic |

---

## 🔄 Which One Should You Use?

### For **Development/Testing:**
✅ Use `/supabase` folder with local Supabase
```bash
npx supabase start
npm run dev
```

### For **Production/Cloud:**
**⚠️ WARNING:** `supabase_schema.sql` is OUTDATED and missing many tables!

**Recommended:** Use CLI instead (see below)

**Legacy Option:** Use `supabase_schema.sql` in Supabase dashboard
```
1. Go to Supabase dashboard → SQL Editor
2. Copy/paste supabase_schema.sql
3. Click Run
4. ⚠️ This will only create basic tables (missing game, settings, ethical features tables)
```

### For **Keeping Them in Sync:**
```bash
# Option 1: Push local migrations to cloud
npx supabase link --project-ref your-project-id
npx supabase db push

# Option 2: Manual update
# Update supabase_schema.sql with latest changes
# Then run it in cloud dashboard
```

---

## 🛠️ Workflow Recommendations

### Recommended Workflow

1. **Local Development** (Use `/supabase` folder):
   ```bash
   # Make schema changes locally
   npx supabase migration new add_new_feature
   # Edit the new migration file
   npx supabase db reset  # Test changes
   ```

2. **Test Locally** (Use `/supabase` folder):
   ```bash
   npm run dev
   # Test your changes
   ```

3. **Deploy to Cloud** (Two options):

   **Option A:** Use CLI (✅ Recommended - Most Complete)
   ```bash
   npx supabase link --project-ref your-project-id
   npx supabase db push
   # This pushes ALL migrations with ALL tables
   ```

   **Option B:** Use Manual SQL (⚠️ Outdated - Missing Tables)
   ```bash
   # ⚠️ WARNING: supabase_schema.sql is outdated
   # Go to Supabase dashboard → SQL Editor
   # Paste and run supabase_schema.sql
   # ⚠️ This only creates basic tables, missing many features
   ```

---

## 📝 Important Notes

### ⚠️ Keep Them Synchronized

**Current Status:** They are NOT synchronized!

- **Migrations**: ✅ Up-to-date with ALL features
- **Schema file**: ❌ Outdated, missing many tables

**Current workaround:**

1. **For cloud deployment**: Use CLI instead of the schema file:
   ```bash
   npx supabase link --project-ref your-project-id
   npx supabase db push
   ```

2. **If you update the schema file manually**:
   - You'll need to combine ALL migrations into one file
   - This is tedious and error-prone
   - **Not recommended**

**Better approach:** Just use the CLI for cloud deployment!

### 🔒 Data Differences

- **Local seed data** (`seed.sql`) only runs in local development
- **Cloud projects** don't automatically get seed data
- You may need to manually insert data in cloud

### 🚀 Production Deployment

For production, you have two options:

**Option 1:** Use Supabase CLI (Best Practice)
```bash
npx supabase link --project-ref production-project-id
npx supabase db push
```

**Option 2:** Manual SQL (Legacy/One-time)
- Use `supabase_schema.sql` for initial setup
- Manually update as needed

---

## 💡 Quick Reference

### Check Current Setup

**Local Supabase:**
```bash
npx supabase status
# Shows which migrations are applied
```

**Cloud Supabase:**
- Go to Supabase dashboard → SQL Editor
- Compare with local migrations

### View Local Schema

```bash
# See all applied migrations
ls supabase/migrations/

# View specific migration
cat supabase/migrations/20240101000001_initial_schema.sql
```

### View Cloud Schema

- Go to Supabase dashboard → Table Editor
- Or use: Supabase dashboard → SQL Editor → `SELECT * FROM information_schema.tables;`

---

## 🆘 Troubleshooting

### "Tables don't exist" in local
```bash
npx supabase db reset
```

### "Tables don't exist" in cloud
- Go to Supabase dashboard → SQL Editor
- Copy/paste `supabase_schema.sql` and run it

### Schema out of sync
```bash
# Pull cloud schema to local
npx supabase db pull

# Or push local to cloud
npx supabase db push
```

### Need to add a new table
```bash
# Create new migration
npx supabase migration new add_new_table

# Edit the file, then:
npx supabase db reset  # Test locally

# Deploy to cloud
npx supabase db push
```

---

## 📚 Related Documentation

- **`README_LOCAL_SUPABASE.md`** - Local Supabase setup guide
- **`README_DATABASE_SETUP.md`** - Cloud Supabase setup guide
- **`QUICK_START.md`** - Quick start instructions
- **`ENV_SETUP_GUIDE.md`** - Environment configuration

