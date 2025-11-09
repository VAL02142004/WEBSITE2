-- Create tables for Integrated Ethical Lessons, Scenario Review/Replay, and Post-Scenario Reflection
-- This migration creates the tables needed for the three new learning features

-- Create ethical_lessons table for storing lesson content tied to scenarios
CREATE TABLE IF NOT EXISTS ethical_lessons (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE NOT NULL,
    lesson_type TEXT NOT NULL CHECK (lesson_type IN ('implicit', 'explicit', 'consequence', 'principle')),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    decision_outcome TEXT,
    moral_principle TEXT,
    grade_level TEXT NOT NULL,
    subject TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create reflection_questions table for standardized reflection prompts
CREATE TABLE IF NOT EXISTS reflection_questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE NOT NULL,
    question_type TEXT NOT NULL CHECK (question_type IN ('decision', 'consequence', 'principle', 'alternative', 'learning')),
    question_text TEXT NOT NULL,
    grade_level TEXT NOT NULL,
    subject TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create student_reflections table for storing student reflection responses
CREATE TABLE IF NOT EXISTS student_reflections (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE NOT NULL,
    question_id UUID REFERENCES reflection_questions(id) ON DELETE CASCADE NOT NULL,
    response_text TEXT NOT NULL,
    reflection_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id, scenario_id, question_id)
);

-- Create scenario_replays table for tracking replay analytics
CREATE TABLE IF NOT EXISTS scenario_replays (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE NOT NULL,
    replay_number INTEGER NOT NULL DEFAULT 1,
    choices_made JSONB NOT NULL,
    outcomes_explored JSONB,
    time_spent INTEGER, -- in minutes
    completion_status TEXT CHECK (completion_status IN ('completed', 'partial', 'abandoned')),
    replay_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create lesson_progress table for tracking ethical lesson completion
CREATE TABLE IF NOT EXISTS lesson_progress (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    lesson_id UUID REFERENCES ethical_lessons(id) ON DELETE CASCADE NOT NULL,
    scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE NOT NULL,
    completed BOOLEAN DEFAULT false,
    completion_date TIMESTAMP WITH TIME ZONE,
    understanding_score INTEGER CHECK (understanding_score >= 1 AND understanding_score <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id, lesson_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_ethical_lessons_scenario_id ON ethical_lessons(scenario_id);
CREATE INDEX IF NOT EXISTS idx_ethical_lessons_grade_level ON ethical_lessons(grade_level);
CREATE INDEX IF NOT EXISTS idx_reflection_questions_scenario_id ON reflection_questions(scenario_id);
CREATE INDEX IF NOT EXISTS idx_student_reflections_student_id ON student_reflections(student_id);
CREATE INDEX IF NOT EXISTS idx_student_reflections_scenario_id ON student_reflections(scenario_id);
CREATE INDEX IF NOT EXISTS idx_scenario_replays_student_id ON scenario_replays(student_id);
CREATE INDEX IF NOT EXISTS idx_scenario_replays_scenario_id ON scenario_replays(scenario_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_student_id ON lesson_progress(student_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_lesson_id ON lesson_progress(lesson_id);

-- Enable Row Level Security (RLS)
ALTER TABLE ethical_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE reflection_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_reflections ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenario_replays ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies - Allow anonymous access for teacher management system
CREATE POLICY "Allow anonymous access to ethical_lessons" ON ethical_lessons
    FOR ALL USING (true);

CREATE POLICY "Allow anonymous access to reflection_questions" ON reflection_questions
    FOR ALL USING (true);

CREATE POLICY "Allow anonymous access to student_reflections" ON student_reflections
    FOR ALL USING (true);

CREATE POLICY "Allow anonymous access to scenario_replays" ON scenario_replays
    FOR ALL USING (true);

CREATE POLICY "Allow anonymous access to lesson_progress" ON lesson_progress
    FOR ALL USING (true);

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_ethical_lessons_updated_at 
    BEFORE UPDATE ON ethical_lessons 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reflection_questions_updated_at 
    BEFORE UPDATE ON reflection_questions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_student_reflections_updated_at 
    BEFORE UPDATE ON student_reflections 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scenario_replays_updated_at 
    BEFORE UPDATE ON scenario_replays 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lesson_progress_updated_at 
    BEFORE UPDATE ON lesson_progress 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Grant necessary permissions
GRANT ALL ON ethical_lessons TO anon, authenticated;
GRANT ALL ON reflection_questions TO anon, authenticated;
GRANT ALL ON student_reflections TO anon, authenticated;
GRANT ALL ON scenario_replays TO anon, authenticated;
GRANT ALL ON lesson_progress TO anon, authenticated;
