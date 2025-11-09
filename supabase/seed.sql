-- Seed data for local Supabase development
-- This file contains initial data for testing the VNEthics integration

-- Insert sample classes
INSERT INTO classes (name, grade, section, subject, teacher_name, schedule, room) VALUES
('GMRC/ESP Grade 5A', 'Grade 5', 'Section A', 'GMRC/ESP', 'Ms. Garcia', 'Monday 8:00-9:00 AM', 'Room 201'),
('GMRC/ESP Grade 6B', 'Grade 6', 'Section B', 'GMRC/ESP', 'Mr. Santos', 'Tuesday 9:00-10:00 AM', 'Room 202');

-- Insert sample scenarios
INSERT INTO scenarios (title, description, grade_level, subject, content, is_active) VALUES
('Respect for Others', 'Learning about respecting classmates and teachers', 'Grade 5', 'GMRC/ESP', '{"choices": [{"text": "Help a classmate", "moral_score": 5}, {"text": "Ignore them", "moral_score": -2}]}', true),
('Honesty in School', 'Understanding the importance of honesty in academic work', 'Grade 6', 'GMRC/ESP', '{"choices": [{"text": "Admit mistake", "moral_score": 5}, {"text": "Blame others", "moral_score": -3}]}', true);

-- Insert sample scenario analytics
INSERT INTO scenario_analytics (scenario_id, total_players, completion_rate, average_moral_score) VALUES
('scenario1', 0, 0.0, 0.0),
('scenario2', 0, 0.0, 0.0);
