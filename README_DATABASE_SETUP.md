# Database Setup Instructions

The "Error loading students" issue occurs because the required database tables don't exist in your Supabase project. This setup also integrates the student management system with the VNEthics game authentication.

## Integration Features

✅ **Automatic Game Account Creation**: When you add a student through the Site, it automatically:
- Creates a Supabase Auth user account
- Creates a user profile for the VNEthics game
- Links the student record with the game account
- Students can immediately log into VNEthics using their credentials

✅ **Synchronized Data**: The student's Game Login Username and Password from the Site are the same credentials used in VNEthics.

Follow these steps to set up the integrated system:

## 1. Access Supabase Dashboard

1. Go to [https://supabase.com](https://supabase.com)
2. Sign in to your account
3. Navigate to your project (qcgkynncqksshfjtkyrj)

## 2. Set Up Database Schema

1. In your Supabase dashboard, go to the **SQL Editor** tab
2. Create a new query
3. Copy and paste the entire contents of `supabase_schema.sql` into the editor
4. Click **Run** to execute the SQL script

This will create the following tables:
- `students` - For managing student information (linked to Supabase Auth)
- `classes` - For class management
- `scenarios` - For educational scenarios
- `student_progress` - For tracking student progress
- `user_profiles` - For VNEthics game user data (from existing VNEthics schema)
- Views for analytics and reporting

## 3. Verify Setup

After running the SQL script, you should see:
- ✅ All tables created successfully
- ✅ Sample data inserted (2 classes, 2 scenarios)
- ✅ Proper permissions set for anonymous access
- ✅ Integration with VNEthics game authentication

## 4. Test the Application

1. Go back to your Site application
2. Navigate to the Student Management tab
3. You should now see the student list without errors

## Troubleshooting

If you still see errors:
1. Check the browser console (F12) for specific error messages
2. Verify that the Supabase URL and API key are correct in `src/service/supabase.js`
3. Ensure the database schema was created successfully in Supabase

## How the Integration Works

### Adding Students
1. **In Site**: Add a student with Game Login Username and Password
2. **Automatically Created**:
   - Supabase Auth user account
   - User profile for VNEthics game
   - Student record linked to auth account

### Student Login to VNEthics
1. **Student opens VNEthics game**
2. **Uses credentials from Site**: Same username/password entered in Student Management
3. **Game authenticates**: Via Supabase Auth system
4. **Access granted**: Student can play scenarios and save progress

### Sample Data
The setup script includes:
- 2 classes (Grade 5A and Grade 6B)
- 2 scenarios (Respect for Others, Honesty in School)

Students will be created through the Site interface to ensure proper integration.

## Testing the Integration

1. **Add a student** through the Site's Student Management tab
2. **Note the credentials** (username/password) shown in the success message
3. **Open VNEthics game** and try logging in with those same credentials
4. **Verify**: Student should be able to access the game and their progress will be tracked
