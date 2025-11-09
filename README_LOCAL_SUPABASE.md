# Local Supabase Setup Guide

This guide will help you set up and use local Supabase for the VNEthics integration.

## ✅ What's Already Done

Your local Supabase instance is already configured and running! Here's what's set up:

### **🔧 Configuration**
- **Local Supabase URL**: `http://127.0.0.1:54321`
- **Database URL**: `postgresql://postgres:postgres@127.0.0.1:54322/postgres`
- **Studio URL**: `http://127.0.0.1:54323` (Database management interface)
- **API Keys**: Automatically configured in both Site and VNEthics

### **📊 Database Schema**
All necessary tables are created and ready:
- ✅ `students` - Student management
- ✅ `classes` - Class management  
- ✅ `scenarios` - Educational scenarios
- ✅ `student_progress` - Progress tracking
- ✅ `user_profiles` - VNEthics game users
- ✅ `save_games` - Game save data
- ✅ `game_progress` - Game analytics
- ✅ `scenario_analytics` - Scenario statistics

## 🚀 How to Use

### **1. Site Application**
Your Site is already configured to use local Supabase. Simply:
1. Start the development server: `npm run dev`
2. Navigate to Student Management tab
3. Add students - they'll automatically get VNEthics game accounts

### **2. VNEthics Game**
The game is configured to use the same local database:
1. Students log in with credentials from the Site
2. Game progress is tracked and linked to student records
3. All data is stored locally

### **3. Database Management**
Access Supabase Studio at: **http://127.0.0.1:54323**
- View and edit data
- Run SQL queries
- Monitor API usage
- Manage users and authentication

## 🎮 Testing the Integration

### **Step 1: Add a Student**
1. Open Site at `http://localhost:5174`
2. Go to Student Management tab
3. Add a new student with:
   - Name: "Test Student"
   - Email: "test@example.com"
   - Grade: "Grade 5"
   - Section: "Section A"
   - Username and password will be auto-generated

### **Step 2: Test Game Login**
1. Open VNEthics game
2. Use the credentials shown when adding the student
3. Verify successful login and game access

### **Step 3: Verify Data Integration**
1. Check Supabase Studio at `http://127.0.0.1:54323`
2. Look for:
   - Student record in `students` table
   - User profile in `user_profiles` table
   - Auth user in Authentication section

## 🔄 Managing Local Supabase

### **Start Supabase**
```bash
cd Site
npx supabase start
```

### **Stop Supabase**
```bash
cd Site
npx supabase stop
```

### **Reset Database**
```bash
cd Site
npx supabase db reset
```

### **View Logs**
```bash
cd Site
npx supabase logs
```

## 📁 Important Files

- **`Site/supabase/config.toml`** - Supabase configuration
- **`Site/supabase/migrations/`** - Database schema migrations
- **`Site/supabase/seed.sql`** - Sample data
- **`Site/src/service/supabase.js`** - Site database client
- **`VNthics-main/game/supabase_config.py`** - Game database client

## 🛠️ Development Workflow

1. **Make changes to database schema**: Edit migration files in `Site/supabase/migrations/`
2. **Apply changes**: Run `npx supabase db reset` to apply new migrations
3. **Test integration**: Use both Site and VNEthics to verify changes work
4. **View data**: Use Supabase Studio to inspect database state

## 🔧 Environment Variables (Optional)

If you want to override the default local configuration, create a `.env.local` file in the Site directory:

```env
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH
VITE_SUPABASE_SERVICE_KEY=sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz
```

## 🎯 Benefits of Local Supabase

✅ **Fast Development**: No network latency
✅ **Offline Work**: Works without internet
✅ **Cost Free**: No usage limits or costs
✅ **Full Control**: Complete access to database
✅ **Easy Reset**: Quick database resets for testing
✅ **Debugging**: Easy to inspect data and logs

## 🆘 Troubleshooting

### **Port Already in Use**
```bash
npx supabase stop
npx supabase start
```

### **Database Connection Issues**
Check if Supabase is running:
```bash
npx supabase status
```

### **Migration Errors**
Reset the database:
```bash
npx supabase db reset
```

### **Site Not Connecting**
Verify the Site is using local URLs:
- Check browser console for connection errors
- Ensure Supabase is running on port 54321

Your local Supabase setup is ready to use! The integration between Site and VNEthics should work seamlessly with the local database.
