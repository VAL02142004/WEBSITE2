-- Seed data for Ethical Features (Integrated Lessons, Reflections, and Replay tracking)
-- This file contains sample data for the three new learning features

-- Insert sample ethical lessons for scenarios
INSERT INTO ethical_lessons (scenario_id, lesson_type, title, content, decision_outcome, moral_principle, grade_level, subject, is_active) VALUES
-- Lessons for Scenario 1 (Filipino Family Story)
((SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), 'consequence', 'The Power of Honesty', 
'When you choose to be honest, even when it''s difficult, you build trust and strengthen relationships. Your honesty shows respect for others and creates a foundation for meaningful connections. This lesson teaches us that honesty is not just about telling the truth, but about building character and trustworthiness.',
'positive consequences', 'Honesty and integrity build trust and respect', 'Grade 5', 'GMRC/ESP', true),

((SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), 'principle', 'Family Unity in Difficult Times', 
'Challenges can either divide families or bring them closer together. When family members support each other during difficult times, they demonstrate love, respect, and the strength of their bond. This principle shows that unity and cooperation are essential for overcoming life''s obstacles.',
'working together', 'Family unity and mutual support during challenges', 'Grade 5', 'GMRC/ESP', true),

((SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), 'explicit', 'The Value of Responsibility', 
'Being responsible means taking ownership of your actions and their consequences. When you make mistakes, owning up to them shows maturity and helps you learn and grow. This explicit lesson teaches that responsibility is a key virtue in becoming a good person.',
'accepting consequences', 'Responsibility means accepting the consequences of your actions', 'Grade 5', 'GMRC/ESP', true),

-- Lessons for Scenario 2 (Honesty in School)
((SELECT id FROM scenarios WHERE title LIKE '%Honesty%' LIMIT 1), 'consequence', 'The Impact of Academic Honesty', 
'Academic honesty is not just about following rules; it''s about developing integrity and respect for learning. When you are honest in your academic work, you show respect for your teachers, classmates, and the educational process itself.',
'positive learning outcomes', 'Academic honesty builds character and respect for learning', 'Grade 6', 'GMRC/ESP', true),

((SELECT id FROM scenarios WHERE title LIKE '%Honesty%' LIMIT 1), 'implicit', 'Building Trust Through Actions', 
'Trust is earned through consistent honest behavior. When others see that you are trustworthy, they feel confident in your character and are more likely to support and help you in return. This implicit lesson shows how honesty creates positive relationships.',
'building relationships', 'Trust is earned through consistent honest actions', 'Grade 6', 'GMRC/ESP', true);

-- Insert sample reflection questions for scenarios
INSERT INTO reflection_questions (scenario_id, question_type, question_text, grade_level, subject, is_active) VALUES
-- Questions for Scenario 1
((SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), 'decision', 
'Looking back at your decisions in this scenario, which choice do you think was the most important? Why do you think it had the biggest impact on the story?', 'Grade 5', 'GMRC/ESP', true),

((SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), 'consequence', 
'How did your choices affect the other characters in the story? What did you learn about the consequences of your actions on family relationships?', 'Grade 5', 'GMRC/ESP', true),

((SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), 'principle', 
'What moral principle or value do you think was most important in this scenario? How did you apply it in your decisions, and why was it significant?', 'Grade 5', 'GMRC/ESP', true),

((SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), 'alternative', 
'If you could replay this scenario, what would you do differently? What other options did you consider, and what might have happened if you had chosen them?', 'Grade 5', 'GMRC/ESP', true),

((SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), 'learning', 
'What is the most important lesson you learned from this scenario? How will you apply this lesson in your real life, especially in your relationships with family and friends?', 'Grade 5', 'GMRC/ESP', true),

-- Questions for Scenario 2
((SELECT id FROM scenarios WHERE title LIKE '%Honesty%' LIMIT 1), 'decision', 
'Which decision in this scenario do you think required the most courage? Explain why this choice was challenging and what it taught you about honesty.', 'Grade 6', 'GMRC/ESP', true),

((SELECT id FROM scenarios WHERE title LIKE '%Honesty%' LIMIT 1), 'consequence', 
'How did your choices affect your academic integrity and relationships with teachers and classmates? What were the short-term and long-term consequences?', 'Grade 6', 'GMRC/ESP', true),

((SELECT id FROM scenarios WHERE title LIKE '%Honesty%' LIMIT 1), 'principle', 
'What does academic honesty mean to you? How does being honest in school prepare you for being honest in other areas of life?', 'Grade 6', 'GMRC/ESP', true),

((SELECT id FROM scenarios WHERE title LIKE '%Honesty%' LIMIT 1), 'alternative', 
'What would have happened if you had chosen to be dishonest? How might that have affected your character development and relationships?', 'Grade 6', 'GMRC/ESP', true),

((SELECT id FROM scenarios WHERE title LIKE '%Honesty%' LIMIT 1), 'learning', 
'How has this scenario changed your understanding of honesty? What specific strategies will you use to maintain academic integrity in the future?', 'Grade 6', 'GMRC/ESP', true);

-- Insert sample lesson progress (completed lessons for demonstration)
INSERT INTO lesson_progress (student_id, lesson_id, scenario_id, completed, completion_date, understanding_score) VALUES
-- Sample completed lessons for demonstration
((SELECT id FROM students LIMIT 1), (SELECT id FROM ethical_lessons LIMIT 1), (SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), true, NOW(), 5),
((SELECT id FROM students LIMIT 1), (SELECT id FROM ethical_lessons LIMIT 1 OFFSET 1), (SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), true, NOW(), 4),
((SELECT id FROM students LIMIT 1), (SELECT id FROM ethical_lessons LIMIT 1 OFFSET 2), (SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), true, NOW(), 5);

-- Insert sample student reflections (responses to reflection questions)
INSERT INTO student_reflections (student_id, scenario_id, question_id, response_text, reflection_date) VALUES
-- Sample reflection responses for demonstration
((SELECT id FROM students LIMIT 1), (SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), (SELECT id FROM reflection_questions LIMIT 1), 
'I think the most important decision was when Miguel chose to admit his mistake to Pedro. This choice showed honesty and courage, and it strengthened their friendship. It taught me that being honest, even when it''s hard, is the right thing to do.', NOW()),

((SELECT id FROM students LIMIT 1), (SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), (SELECT id FROM reflection_questions LIMIT 1 OFFSET 1), 
'My choices affected the family by bringing them closer together during difficult times. When I chose to help and support each other, it showed how important family unity is. I learned that our actions can either strengthen or weaken our relationships.', NOW()),

((SELECT id FROM students LIMIT 1), (SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), (SELECT id FROM reflection_questions LIMIT 1 OFFSET 2), 
'The most important moral principle was respect and responsibility. I applied it by making choices that showed respect for others and taking responsibility for my actions. This principle guided me to make better decisions throughout the scenario.', NOW());

-- Insert sample scenario replays (replay tracking data)
INSERT INTO scenario_replays (student_id, scenario_id, replay_number, choices_made, outcomes_explored, time_spent, completion_status, replay_date) VALUES
-- Sample replay data for demonstration
((SELECT id FROM students LIMIT 1), (SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), 1,
'[{"choice_number": 1, "choice_text": "Bumangon nang maaga at tumulong sa mga gawaing bahay", "moral_impact": 1, "timestamp": "2024-01-01T10:00:00"}, {"choice_number": 2, "choice_text": "Umamin at humingi ng tawad nang taos-puso", "moral_impact": 1, "timestamp": "2024-01-01T10:05:00"}]',
'[{"description": "Family stayed united and supported each other", "lesson_learned": "Unity helps overcome challenges", "timestamp": "2024-01-01T10:10:00"}, {"description": "Miguel learned the value of honesty and responsibility", "lesson_learned": "Honesty builds trust and strengthens relationships", "timestamp": "2024-01-01T10:15:00"}]',
15.5, 'completed', NOW()),

((SELECT id FROM students LIMIT 1), (SELECT id FROM scenarios WHERE title LIKE '%Respect%' LIMIT 1), 2,
'[{"choice_number": 1, "choice_text": "Magpahinga pa at ipagpaliban ang pagtulong", "moral_impact": -1, "timestamp": "2024-01-01T11:00:00"}, {"choice_number": 2, "choice_text": "Itago at itanggi ang pagkakamali", "moral_impact": -1, "timestamp": "2024-01-01T11:05:00"}]',
'[{"description": "Family experienced tension and conflict", "lesson_learned": "Avoiding responsibility creates problems", "timestamp": "2024-01-01T11:10:00"}, {"description": "Miguel felt guilty and lost trust", "lesson_learned": "Dishonesty damages relationships and self-respect", "timestamp": "2024-01-01T11:15:00"}]',
12.0, 'completed', NOW()),

((SELECT id FROM students LIMIT 1), (SELECT id FROM scenarios WHERE title LIKE '%Honesty%' LIMIT 1), 1,
'[{"choice_number": 1, "choice_text": "Admit mistake", "moral_impact": 5, "timestamp": "2024-01-01T14:00:00"}]',
'[{"description": "Student showed integrity and earned respect", "lesson_learned": "Honesty builds character and trust", "timestamp": "2024-01-01T14:05:00"}]',
8.0, 'completed', NOW());

-- Update scenarios table to ensure we have proper references
UPDATE scenarios SET grade_level = 'Grade 5', subject = 'GMRC/ESP' WHERE title LIKE '%Respect%';
UPDATE scenarios SET grade_level = 'Grade 6', subject = 'GMRC/ESP' WHERE title LIKE '%Honesty%';

-- Create indexes for better performance on the new tables
CREATE INDEX IF NOT EXISTS idx_ethical_lessons_scenario_grade ON ethical_lessons(scenario_id, grade_level);
CREATE INDEX IF NOT EXISTS idx_reflection_questions_scenario_type ON reflection_questions(scenario_id, question_type);
CREATE INDEX IF NOT EXISTS idx_student_reflections_student_scenario ON student_reflections(student_id, scenario_id);
CREATE INDEX IF NOT EXISTS idx_scenario_replays_student_scenario ON scenario_replays(student_id, scenario_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_student_completed ON lesson_progress(student_id, completed);

-- Grant additional permissions for the new tables
GRANT SELECT, INSERT, UPDATE, DELETE ON ethical_lessons TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON reflection_questions TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON student_reflections TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON scenario_replays TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON lesson_progress TO anon, authenticated;

-- Create views for easier data access
CREATE OR REPLACE VIEW v_ethical_lessons_summary AS
SELECT 
    el.id,
    el.title,
    el.lesson_type,
    el.moral_principle,
    s.title as scenario_title,
    s.grade_level,
    s.subject,
    COUNT(lp.id) as completion_count,
    AVG(lp.understanding_score) as average_understanding
FROM ethical_lessons el
LEFT JOIN scenarios s ON el.scenario_id = s.id
LEFT JOIN lesson_progress lp ON el.id = lp.lesson_id AND lp.completed = true
WHERE el.is_active = true
GROUP BY el.id, el.title, el.lesson_type, el.moral_principle, s.title, s.grade_level, s.subject
ORDER BY s.grade_level, el.lesson_type;

CREATE OR REPLACE VIEW v_reflection_summary AS
SELECT 
    rq.id,
    rq.question_text,
    rq.question_type,
    s.title as scenario_title,
    s.grade_level,
    COUNT(sr.id) as response_count,
    AVG(LENGTH(sr.response_text)) as average_response_length
FROM reflection_questions rq
LEFT JOIN scenarios s ON rq.scenario_id = s.id
LEFT JOIN student_reflections sr ON rq.id = sr.question_id
WHERE rq.is_active = true
GROUP BY rq.id, rq.question_text, rq.question_type, s.title, s.grade_level
ORDER BY s.grade_level, rq.question_type;

CREATE OR REPLACE VIEW v_replay_analytics AS
SELECT 
    sr.scenario_id,
    s.title as scenario_title,
    s.grade_level,
    COUNT(sr.id) as total_replays,
    COUNT(CASE WHEN sr.completion_status = 'completed' THEN 1 END) as completed_replays,
    AVG(sr.time_spent) as average_time_spent,
    COUNT(DISTINCT sr.student_id) as unique_students
FROM scenario_replays sr
LEFT JOIN scenarios s ON sr.scenario_id = s.id
GROUP BY sr.scenario_id, s.title, s.grade_level
ORDER BY s.grade_level, total_replays DESC;

-- Grant permissions on the views
GRANT SELECT ON v_ethical_lessons_summary TO anon, authenticated;
GRANT SELECT ON v_reflection_summary TO anon, authenticated;
GRANT SELECT ON v_replay_analytics TO anon, authenticated;
