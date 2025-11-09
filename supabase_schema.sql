-- Supabase Database Schema for Teacher Management System
-- Run this SQL in your Supabase SQL editor to set up the database

-- Create students table (linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS students (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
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

-- Create classes table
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

-- Create scenarios table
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

-- Create student_progress table
CREATE TABLE IF NOT EXISTS student_progress (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE,
    progress_data JSONB,
    score INTEGER DEFAULT 0,
    feedback TEXT,
    core_values TEXT[] DEFAULT '{}',
    date_assessed DATE DEFAULT CURRENT_DATE,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_students_username ON students(username);
CREATE INDEX IF NOT EXISTS idx_students_grade_section ON students(grade, section);
CREATE INDEX IF NOT EXISTS idx_students_email ON students(email);
CREATE INDEX IF NOT EXISTS idx_classes_grade_section ON classes(grade, section);
CREATE INDEX IF NOT EXISTS idx_scenarios_grade_level ON scenarios(grade_level);
CREATE INDEX IF NOT EXISTS idx_scenarios_subject ON scenarios(subject);
CREATE INDEX IF NOT EXISTS idx_student_progress_student_id ON student_progress(student_id);
CREATE INDEX IF NOT EXISTS idx_student_progress_scenario_id ON student_progress(scenario_id);

-- Enable Row Level Security (RLS)
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies - Allow anonymous access for teacher management system
CREATE POLICY "Allow anonymous access to students" ON students
    FOR ALL USING (true);

CREATE POLICY "Allow anonymous access to classes" ON classes
    FOR ALL USING (true);

CREATE POLICY "Allow anonymous access to scenarios" ON scenarios
    FOR ALL USING (true);

CREATE POLICY "Allow anonymous access to student_progress" ON student_progress
    FOR ALL USING (true);

-- Create function for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_students_updated_at 
    BEFORE UPDATE ON students 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_classes_updated_at 
    BEFORE UPDATE ON classes 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scenarios_updated_at 
    BEFORE UPDATE ON scenarios 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_student_progress_updated_at 
    BEFORE UPDATE ON student_progress 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL VIEWS IN SCHEMA public TO anon, authenticated;

-- Note: Sample data will be created automatically when you add students through the Site interface
-- This ensures proper integration with Supabase Auth and user_profiles

INSERT INTO classes (name, grade, section, subject, teacher_name, schedule, room) VALUES
('GMRC/ESP Grade 5A', 'Grade 5', 'Section A', 'GMRC/ESP', 'Ms. Garcia', 'Monday 8:00-9:00 AM', 'Room 201'),
('GMRC/ESP Grade 6B', 'Grade 6', 'Section B', 'GMRC/ESP', 'Mr. Santos', 'Tuesday 9:00-10:00 AM', 'Room 202');

INSERT INTO scenarios (title, description, grade_level, subject, content, is_active) VALUES
('Respect for Others', 'Learning about respecting classmates and teachers', 'Grade 5', 'GMRC/ESP', '{"choices": [{"text": "Help a classmate", "moral_score": 5}, {"text": "Ignore them", "moral_score": -2}]}', true),
('Honesty in School', 'Understanding the importance of honesty in academic work', 'Grade 6', 'GMRC/ESP', '{"choices": [{"text": "Admit mistake", "moral_score": 5}, {"text": "Blame others", "moral_score": -3}]}', true);
