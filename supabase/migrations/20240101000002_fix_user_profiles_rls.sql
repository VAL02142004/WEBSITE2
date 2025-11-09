-- Fix RLS policy for user_profiles to allow anonymous username lookup
-- This allows the VNEthics game to look up usernames for authentication

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;

-- Create new policies that allow anonymous access for username lookup
CREATE POLICY "Allow anonymous username lookup" ON user_profiles
    FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to view own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Allow authenticated users to update own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Allow authenticated users to insert own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);


