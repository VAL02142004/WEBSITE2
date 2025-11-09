-- Fix Progress Tracking schema to match component expectations
-- This migration adds missing fields to support the ProgressTracking component

-- Add missing fields to students table
ALTER TABLE students 
ADD COLUMN IF NOT EXISTS first_name TEXT,
ADD COLUMN IF NOT EXISTS last_name TEXT;

-- Update existing records to populate first_name and last_name from name field
UPDATE students 
SET 
    first_name = SPLIT_PART(name, ' ', 1),
    last_name = CASE 
        WHEN POSITION(' ' IN name) > 0 THEN SPLIT_PART(name, ' ', 2)
        ELSE ''
    END
WHERE first_name IS NULL OR last_name IS NULL;

-- Make first_name and last_name NOT NULL after populating
ALTER TABLE students 
ALTER COLUMN first_name SET NOT NULL,
ALTER COLUMN last_name SET NOT NULL;

-- Add missing fields to student_progress table
ALTER TABLE student_progress 
ADD COLUMN IF NOT EXISTS feedback TEXT,
ADD COLUMN IF NOT EXISTS core_values TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS date_assessed DATE DEFAULT CURRENT_DATE,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Make scenario_id nullable since assessments can be done without specific scenarios
ALTER TABLE student_progress 
ALTER COLUMN scenario_id DROP NOT NULL;

-- Make progress_data nullable since it's not always needed for manual assessments
ALTER TABLE student_progress 
ALTER COLUMN progress_data DROP NOT NULL;

-- Add trigger for student_progress updated_at
CREATE TRIGGER update_student_progress_updated_at 
    BEFORE UPDATE ON student_progress 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add some sample data for testing
INSERT INTO students (first_name, last_name, name, email, grade, section, username, password, subject) VALUES
('John', 'Doe', 'John Doe', 'john.doe@example.com', 'Grade 5', 'Section A', 'johndoe', 'password123', 'GMRC/ESP'),
('Jane', 'Smith', 'Jane Smith', 'jane.smith@example.com', 'Grade 6', 'Section B', 'janesmith', 'password123', 'GMRC/ESP'),
('Mike', 'Johnson', 'Mike Johnson', 'mike.johnson@example.com', 'Grade 5', 'Section A', 'mikejohnson', 'password123', 'GMRC/ESP')
ON CONFLICT (username) DO NOTHING;

-- Add some sample progress data
INSERT INTO student_progress (student_id, score, feedback, core_values, date_assessed) 
SELECT 
    s.id,
    FLOOR(RANDOM() * 40 + 60)::INTEGER, -- Random score between 60-100
    'Great work on demonstrating respect and empathy!',
    ARRAY['Respect', 'Empathy'],
    CURRENT_DATE - INTERVAL '1 day'
FROM students s
WHERE s.username IN ('johndoe', 'janesmith', 'mikejohnson')
ON CONFLICT DO NOTHING;
