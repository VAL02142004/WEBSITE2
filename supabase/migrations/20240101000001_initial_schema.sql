-- Initial database schema for VNEthics integration
-- This migration creates all necessary tables for the teacher management system

-- Create user profiles table (extends auth.users) - for VNEthics game
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    grade TEXT,
    section TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    total_play_time INTEGER DEFAULT 0,
    scenarios_completed INTEGER DEFAULT 0,
    average_moral_score DECIMAL(5,2) DEFAULT 0.0
);

-- Create save games table - for VNEthics game
CREATE TABLE IF NOT EXISTS save_games (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    save_name TEXT NOT NULL,
    scenario_id TEXT,
    save_data JSONB NOT NULL,
    moral_score INTEGER DEFAULT 0,
    description TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, save_name)
);

-- Create game progress tracking table - for VNEthics game
CREATE TABLE IF NOT EXISTS game_progress (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    scenario_id TEXT NOT NULL,
    choice_number INTEGER NOT NULL,
    choice_text TEXT NOT NULL,
    choice_result TEXT,
    moral_impact INTEGER DEFAULT 0,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create scenario analytics table (for aggregated data) - for VNEthics game
CREATE TABLE IF NOT EXISTS scenario_analytics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    scenario_id TEXT NOT NULL,
    total_players INTEGER DEFAULT 0,
    completion_rate DECIMAL(5,2) DEFAULT 0.0,
    average_moral_score DECIMAL(5,2) DEFAULT 0.0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(scenario_id)
);

-- Create students table (linked to Supabase Auth users) - for teacher management
CREATE TABLE IF NOT EXISTS students (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    grade TEXT NOT NULL,
    section TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    phone TEXT,
    join_date DATE DEFAULT CURRENT_DATE,
    subject TEXT DEFAULT 'GMRC/ESP',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create classes table - for teacher management
CREATE TABLE IF NOT EXISTS classes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    grade TEXT NOT NULL,
    section TEXT NOT NULL,
    subject TEXT NOT NULL,
    teacher_name TEXT NOT NULL,
    schedule TEXT,
    room TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create scenarios table - for teacher management
CREATE TABLE IF NOT EXISTS scenarios (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    grade_level TEXT NOT NULL,
    subject TEXT NOT NULL,
    content JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create student_progress table - for teacher management
CREATE TABLE IF NOT EXISTS student_progress (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE NOT NULL,
    progress_data JSONB NOT NULL,
    score INTEGER DEFAULT 0,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_save_games_user_id ON save_games(user_id);
CREATE INDEX IF NOT EXISTS idx_save_games_scenario_id ON save_games(scenario_id);
CREATE INDEX IF NOT EXISTS idx_game_progress_user_id ON game_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_game_progress_scenario_id ON game_progress(scenario_id);
CREATE INDEX IF NOT EXISTS idx_game_progress_timestamp ON game_progress(timestamp);
CREATE INDEX IF NOT EXISTS idx_user_profiles_username ON user_profiles(username);
CREATE INDEX IF NOT EXISTS idx_students_username ON students(username);
CREATE INDEX IF NOT EXISTS idx_students_grade_section ON students(grade, section);
CREATE INDEX IF NOT EXISTS idx_students_email ON students(email);
CREATE INDEX IF NOT EXISTS idx_classes_grade_section ON classes(grade, section);
CREATE INDEX IF NOT EXISTS idx_scenarios_grade_level ON scenarios(grade_level);
CREATE INDEX IF NOT EXISTS idx_scenarios_subject ON scenarios(subject);
CREATE INDEX IF NOT EXISTS idx_student_progress_student_id ON student_progress(student_id);
CREATE INDEX IF NOT EXISTS idx_student_progress_scenario_id ON student_progress(scenario_id);

-- Enable Row Level Security (RLS)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE save_games ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenario_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for save_games
CREATE POLICY "Users can view own saves" ON save_games
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own saves" ON save_games
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own saves" ON save_games
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own saves" ON save_games
    FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for game_progress
CREATE POLICY "Users can view own progress" ON game_progress
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress" ON game_progress
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for scenario_analytics (read-only for users, admin can modify)
CREATE POLICY "Anyone can view scenario analytics" ON scenario_analytics
    FOR SELECT USING (true);

-- RLS Policies - Allow anonymous access for teacher management system
CREATE POLICY "Allow anonymous access to students" ON students
    FOR ALL USING (true);

CREATE POLICY "Allow anonymous access to classes" ON classes
    FOR ALL USING (true);

CREATE POLICY "Allow anonymous access to scenarios" ON scenarios
    FOR ALL USING (true);

CREATE POLICY "Allow anonymous access to student_progress" ON student_progress
    FOR ALL USING (true);

-- Create functions for automatic updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_save_games_updated_at 
    BEFORE UPDATE ON save_games 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_last_login 
    BEFORE UPDATE ON user_profiles 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at 
    BEFORE UPDATE ON students 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_classes_updated_at 
    BEFORE UPDATE ON classes 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scenarios_updated_at 
    BEFORE UPDATE ON scenarios 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update user statistics
CREATE OR REPLACE FUNCTION update_user_stats(user_uuid UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE user_profiles 
    SET 
        scenarios_completed = (
            SELECT COUNT(DISTINCT scenario_id) 
            FROM game_progress 
            WHERE user_id = user_uuid 
            AND choice_number = 999
        ),
        average_moral_score = (
            SELECT COALESCE(AVG(moral_impact), 0) 
            FROM game_progress 
            WHERE user_id = user_uuid
        )
    WHERE id = user_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to update scenario analytics
CREATE OR REPLACE FUNCTION update_scenario_analytics(scenario_text TEXT)
RETURNS VOID AS $$
BEGIN
    INSERT INTO scenario_analytics (scenario_id, total_players, completion_rate, average_moral_score)
    SELECT 
        scenario_text,
        COUNT(DISTINCT user_id) as total_players,
        ROUND(
            COUNT(DISTINCT CASE WHEN choice_number = 999 THEN user_id END) * 100.0 / 
            COUNT(DISTINCT user_id), 2
        ) as completion_rate,
        ROUND(AVG(moral_impact), 2) as average_moral_score
    FROM game_progress 
    WHERE scenario_id = scenario_text
    ON CONFLICT (scenario_id) 
    DO UPDATE SET
        total_players = EXCLUDED.total_players,
        completion_rate = EXCLUDED.completion_rate,
        average_moral_score = EXCLUDED.average_moral_score,
        last_updated = NOW();
END;
$$ LANGUAGE plpgsql;

-- Create a view for user dashboard data
CREATE OR REPLACE VIEW user_dashboard AS
SELECT 
    up.id,
    up.username,
    up.full_name,
    up.email,
    up.created_at,
    up.last_login,
    up.scenarios_completed,
    up.average_moral_score,
    COUNT(sg.id) as total_saves,
    MAX(sg.updated_at) as last_save_time
FROM user_profiles up
LEFT JOIN save_games sg ON up.id = sg.user_id
GROUP BY up.id, up.username, up.full_name, up.email, up.created_at, up.last_login, up.scenarios_completed, up.average_moral_score;

-- Create views for analytics (read-only views that aggregate game data)
CREATE OR REPLACE VIEW v_game_progress AS
SELECT 
    gp.id,
    gp.user_id,
    up.username,
    up.full_name,
    gp.scenario_id,
    gp.choice_number,
    gp.choice_text,
    gp.choice_result,
    gp.moral_impact,
    gp.timestamp,
    up.grade,
    up.section
FROM game_progress gp
LEFT JOIN user_profiles up ON gp.user_id = up.id
ORDER BY gp.timestamp DESC;

CREATE OR REPLACE VIEW v_scenario_analytics AS
SELECT 
    sa.id,
    sa.scenario_id,
    sa.total_players,
    sa.completion_rate,
    sa.average_moral_score,
    sa.last_updated
FROM scenario_analytics sa
ORDER BY sa.last_updated DESC;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;
