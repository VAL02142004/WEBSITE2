-- Update scenarios table to match ScenarioManagement component expectations
-- This migration adds missing fields to support the scenario management interface

-- Add missing fields to scenarios table
ALTER TABLE scenarios 
ADD COLUMN IF NOT EXISTS core_values TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS learning_objectives TEXT,
ADD COLUMN IF NOT EXISTS materials_needed TEXT,
ADD COLUMN IF NOT EXISTS duration TEXT,
ADD COLUMN IF NOT EXISTS difficulty TEXT DEFAULT 'medium',
ADD COLUMN IF NOT EXISTS assessment_criteria TEXT;

-- Update existing scenarios with default values
UPDATE scenarios 
SET 
    core_values = CASE 
        WHEN title ILIKE '%respect%' THEN ARRAY['Respect']
        WHEN title ILIKE '%honesty%' THEN ARRAY['Honesty']
        WHEN title ILIKE '%empathy%' THEN ARRAY['Empathy']
        ELSE ARRAY['Responsibility']
    END,
    learning_objectives = 'Students will learn to apply GMRC/ESP values in real-life situations',
    materials_needed = 'Scenario materials and assessment tools',
    duration = '30-45 minutes',
    difficulty = 'medium',
    assessment_criteria = 'Observe student choices and evaluate based on core values demonstrated'
WHERE core_values IS NULL OR core_values = '{}';

-- Add some sample scenarios with the new fields
INSERT INTO scenarios (title, description, grade_level, subject, content, core_values, learning_objectives, materials_needed, duration, difficulty, assessment_criteria) VALUES
('Helping a Classmate in Need', 'A student notices a classmate struggling with their schoolwork and must decide how to help', 'Grade 5', 'GMRC/ESP', '{"scenario": "helping_classmate", "choices": ["Offer help", "Ignore", "Tell teacher"]}', ARRAY['Empathy', 'Kindness', 'Cooperation'], 'Students will demonstrate empathy and willingness to help others', 'Worksheet, scenario cards', '20 minutes', 'easy', 'Observe if students choose to help and how they offer assistance'),
('Being Honest About a Mistake', 'A student accidentally breaks something and must decide whether to admit it or hide it', 'Grade 6', 'GMRC/ESP', '{"scenario": "honesty_test", "choices": ["Admit mistake", "Hide it", "Blame others"]}', ARRAY['Honesty', 'Responsibility'], 'Students will understand the importance of honesty and taking responsibility', 'Props for scenario, reflection sheet', '25 minutes', 'medium', 'Evaluate students ability to admit mistakes and take responsibility'),
('Working Together on a Project', 'Students must collaborate on a group project despite having different ideas', 'Grade 5', 'GMRC/ESP', '{"scenario": "group_project", "choices": ["Compromise", "Insist on own way", "Avoid conflict"]}', ARRAY['Cooperation', 'Respect', 'Fairness'], 'Students will learn to work collaboratively and respect different viewpoints', 'Project materials, group worksheets', '45 minutes', 'medium', 'Assess teamwork skills and ability to compromise'),
('Standing Up for What is Right', 'A student witnesses bullying and must decide how to respond', 'Grade 6', 'GMRC/ESP', '{"scenario": "anti_bullying", "choices": ["Intervene", "Report to teacher", "Stay quiet"]}', ARRAY['Respect', 'Kindness', 'Perseverance'], 'Students will develop courage to stand up for others and against injustice', 'Role-play props, discussion guide', '30 minutes', 'hard', 'Evaluate students courage and moral reasoning')
;
