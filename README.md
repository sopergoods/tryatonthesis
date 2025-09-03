-- ================================================
-- ENHANCED AUTOMATED JUDGING SYSTEM DATABASE
-- ================================================

-- Drop existing database if it exists
DROP DATABASE IF EXISTS judging_system;

-- Create new database
CREATE DATABASE judging_system;
USE judging_system;

-- ================================================
-- 1. USERS TABLE (Admin, Staff, Judges)
-- ================================================
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'staff', 'judge') NOT NULL,
    full_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ================================================
-- 2. EVENT TYPES TABLE (New - supports custom event types)
-- ================================================
CREATE TABLE event_types (
    event_type_id INT AUTO_INCREMENT PRIMARY KEY,
    type_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_pageant BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ================================================
-- 3. ENHANCED COMPETITIONS TABLE
-- ================================================
CREATE TABLE competitions (
    competition_id INT AUTO_INCREMENT PRIMARY KEY,
    competition_name VARCHAR(100) NOT NULL,
    event_type_id INT NOT NULL,
    competition_date DATE NOT NULL,
    event_description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (event_type_id) REFERENCES event_types(event_type_id) ON DELETE CASCADE
);

-- ================================================
-- 4. CRITERIA TEMPLATES TABLE (New - reusable criteria)
-- ================================================
CREATE TABLE criteria_templates (
    template_id INT AUTO_INCREMENT PRIMARY KEY,
    template_name VARCHAR(100) NOT NULL,
    event_type_id INT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_type_id) REFERENCES event_types(event_type_id) ON DELETE CASCADE
);

-- ================================================
-- 5. COMPETITION CRITERIA TABLE (New - detailed scoring)
-- ================================================
CREATE TABLE competition_criteria (
    criteria_id INT AUTO_INCREMENT PRIMARY KEY,
    competition_id INT NOT NULL,
    criteria_name VARCHAR(100) NOT NULL,
    description TEXT,
    percentage DECIMAL(5,2) NOT NULL, -- Weight percentage
    max_score INT DEFAULT 100,
    order_number INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (competition_id) REFERENCES competitions(competition_id) ON DELETE CASCADE
);

-- ================================================
-- 6. ENHANCED JUDGES TABLE
-- ================================================
CREATE TABLE judges (
    judge_id INT AUTO_INCREMENT PRIMARY KEY,
    judge_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    expertise TEXT NOT NULL,
    experience_years INT DEFAULT 0,
    credentials TEXT,
    competition_id INT,
    user_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (competition_id) REFERENCES competitions(competition_id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
);

-- ================================================
-- 7. ENHANCED PARTICIPANTS TABLE (with pageant support)
-- ================================================
CREATE TABLE participants (
    participant_id INT AUTO_INCREMENT PRIMARY KEY,
    participant_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    age INT NOT NULL,
    gender ENUM('male', 'female', 'other') NOT NULL,
    school_organization VARCHAR(100),
    performance_title VARCHAR(200),
    performance_description TEXT,
    competition_id INT NOT NULL,
    registration_fee ENUM('paid', 'pending', 'waived') DEFAULT 'pending',
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -- Pageant specific fields
    height VARCHAR(20),
    measurements VARCHAR(50),
    talents TEXT,
    special_awards TEXT,
    FOREIGN KEY (competition_id) REFERENCES competitions(competition_id) ON DELETE CASCADE
);

-- ================================================
-- 8. DETAILED SCORES TABLE (New - multi-criteria scoring)
-- ================================================
CREATE TABLE detailed_scores (
    score_id INT AUTO_INCREMENT PRIMARY KEY,
    judge_id INT NOT NULL,
    participant_id INT NOT NULL,
    competition_id INT NOT NULL,
    criteria_id INT NOT NULL,
    score DECIMAL(5,2) NOT NULL,
    weighted_score DECIMAL(5,2) NOT NULL, -- Score * percentage
    comments TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (judge_id) REFERENCES judges(judge_id) ON DELETE CASCADE,
    FOREIGN KEY (participant_id) REFERENCES participants(participant_id) ON DELETE CASCADE,
    FOREIGN KEY (competition_id) REFERENCES competitions(competition_id) ON DELETE CASCADE,
    FOREIGN KEY (criteria_id) REFERENCES competition_criteria(criteria_id) ON DELETE CASCADE,
    UNIQUE KEY unique_judge_participant_criteria (judge_id, participant_id, criteria_id)
);

-- ================================================
-- 9. OVERALL SCORES TABLE (New - aggregated final scores)
-- ================================================
CREATE TABLE overall_scores (
    overall_score_id INT AUTO_INCREMENT PRIMARY KEY,
    judge_id INT NOT NULL,
    participant_id INT NOT NULL,
    competition_id INT NOT NULL,
    total_score DECIMAL(5,2) NOT NULL,
    general_comments TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (judge_id) REFERENCES judges(judge_id) ON DELETE CASCADE,
    FOREIGN KEY (participant_id) REFERENCES participants(participant_id) ON DELETE CASCADE,
    FOREIGN KEY (competition_id) REFERENCES competitions(competition_id) ON DELETE CASCADE,
    UNIQUE KEY unique_judge_participant_competition (judge_id, participant_id, competition_id)
);

-- ================================================
-- 10. INSERT SAMPLE DATA
-- ================================================

-- Insert sample users
INSERT INTO users (username, password, role, full_name) VALUES
('admin', 'admin123', 'admin', 'System Administrator'),
('staff1', 'password123', 'staff', 'Staff Member One'),
('staff2', 'password123', 'staff', 'Staff Member Two');

-- Insert sample event types
INSERT INTO event_types (type_name, description, is_pageant) VALUES
('Music Performance', 'Musical performances including singing, instrumental, and composition', FALSE),
('Dance Competition', 'Various dance styles and choreographed performances', FALSE),
('Art Exhibition', 'Visual arts including painting, sculpture, and digital art', FALSE),
('Beauty Pageant', 'Beauty pageant with talent, interview, and presentation segments', TRUE),
('Talent Show', 'Multi-category talent showcase', FALSE),
('Academic Competition', 'Quiz bowls, debates, and academic contests', FALSE);

-- Insert sample competitions
INSERT INTO competitions (competition_name, event_type_id, competition_date, event_description) VALUES
('Spring Music Festival 2025', 1, '2025-03-15', 'Annual music competition featuring various musical categories'),
('Annual Dance Competition', 2, '2025-04-20', 'Competitive dance event with multiple age categories'),
('Art Showcase 2025', 3, '2025-05-10', 'Student art exhibition and competition'),
('Miss School Beauty Pageant', 4, '2025-06-05', 'Beauty pageant with talent, interview, and evening gown segments'),
('Talent Extravaganza', 5, '2025-07-15', 'Multi-talent competition open to all students');

-- Insert sample criteria for Music Competition
INSERT INTO competition_criteria (competition_id, criteria_name, description, percentage, max_score, order_number) VALUES
(1, 'Technical Skill', 'Accuracy, timing, and technical execution', 40.0, 100, 1),
(1, 'Artistic Expression', 'Emotional delivery and interpretation', 35.0, 100, 2),
(1, 'Stage Presence', 'Confidence, engagement with audience', 25.0, 100, 3);

-- Insert sample criteria for Beauty Pageant
INSERT INTO competition_criteria (competition_id, criteria_name, description, percentage, max_score, order_number) VALUES
(4, 'Beauty & Poise', 'Overall beauty, poise, and presentation', 30.0, 100, 1),
(4, 'Talent Performance', 'Skill and presentation of chosen talent', 35.0, 100, 2),
(4, 'Interview & Communication', 'Articulation, intelligence, and personality', 25.0, 100, 3),
(4, 'Evening Gown & Modeling', 'Grace, elegance, and modeling skills', 10.0, 100, 4);

-- Insert sample judge users
INSERT INTO users (username, password, role, full_name) VALUES
('musicjudge1', 'judge123', 'judge', 'Dr. Sarah Johnson'),
('dancejudge1', 'judge123', 'judge', 'Prof. Michael Chen'),
('artjudge1', 'judge123', 'judge', 'Ms. Elena Rodriguez'),
('pageantjudge1', 'judge123', 'judge', 'Ms. Victoria Grace');

-- Insert sample judges
INSERT INTO judges (judge_name, email, phone, expertise, experience_years, credentials, competition_id, user_id) VALUES
('Dr. Sarah Johnson', 'sarah.johnson@email.com', '555-0101', 'Classical and contemporary music, vocal performance, music theory', 15, 'PhD in Music Education, 15 years orchestral experience, Certified Music Judge', 1, 4),
('Prof. Michael Chen', 'michael.chen@email.com', '555-0102', 'Ballet, contemporary dance, choreography', 12, 'Professional Ballet Dancer, Choreography Certificate, Dance Academy Director', 2, 5),
('Ms. Elena Rodriguez', 'elena.rodriguez@email.com', '555-0103', 'Fine arts, sculpture, digital art', 8, 'MFA in Fine Arts, Gallery Curator for 8 years, Art Competition Judge', 3, 6),
('Ms. Victoria Grace', 'victoria.grace@email.com', '555-0105', 'Beauty pageants, public speaking, talent evaluation', 10, 'Former Miss State, Pageant Director, Public Speaking Coach', 4, 7);

-- Insert sample participants
INSERT INTO participants (participant_name, email, phone, age, gender, school_organization, performance_title, performance_description, competition_id, registration_fee, height, measurements, talents, special_awards) VALUES
('Alice Thompson', 'alice.thompson@email.com', '555-1001', 16, 'female', 'Central High School', 'Moonlight Sonata', 'Classical piano performance of Beethoven', 1, 'paid', NULL, NULL, NULL, NULL),
('Bob Martinez', 'bob.martinez@email.com', '555-1002', 17, 'male', 'Westside Academy', 'Hip Hop Fusion', 'Contemporary hip hop with classical elements', 2, 'paid', NULL, NULL, NULL, NULL),
('Carol Lee', 'carol.lee@email.com', '555-1003', 15, 'female', 'Arts Preparatory School', 'Abstract Emotions', 'Oil painting exploring human emotions', 3, 'pending', NULL, NULL, NULL, NULL),
('Diana Prince', 'diana.prince@email.com', '555-1005', 18, 'female', 'Metropolitan High', 'Miss Metropolitan', 'Representing grace and intelligence', 4, 'paid', '5\'7"', '34-24-36', 'Classical violin, Public speaking, French language', 'Honor Roll, Student Council President, Volunteer of the Year'),
('Emma Wilson', 'emma.wilson@email.com', '555-1006', 16, 'female', 'Central High School', 'Jazz Improvisation', 'Original jazz piano composition', 5, 'paid', NULL, NULL, NULL, NULL);

-- ================================================
-- 11. USEFUL VIEWS
-- ================================================

-- Enhanced competition view with event types
CREATE VIEW competition_details_view AS
SELECT 
    c.competition_id,
    c.competition_name,
    c.competition_date,
    c.event_description,
    et.type_name,
    et.is_pageant,
    COUNT(DISTINCT p.participant_id) as participant_count,
    COUNT(DISTINCT j.judge_id) as judge_count
FROM competitions c
JOIN event_types et ON c.event_type_id = et.event_type_id
LEFT JOIN participants p ON c.competition_id = p.competition_id
LEFT JOIN judges j ON c.competition_id = j.competition_id
GROUP BY c.competition_id, c.competition_name, c.competition_date, c.event_description, et.type_name, et.is_pageant;

-- Enhanced participant view with pageant support
CREATE VIEW participant_details_view AS
SELECT 
    p.participant_id,
    p.participant_name,
    p.email,
    p.age,
    p.gender,
    p.school_organization,
    p.performance_title,
    p.performance_description,
    p.registration_fee,
    p.registration_date,
    p.height,
    p.measurements,
    p.talents,
    p.special_awards,
    c.competition_id,
    c.competition_name,
    et.type_name,
    et.is_pageant
FROM participants p
JOIN competitions c ON p.competition_id = c.competition_id
JOIN event_types et ON c.event_type_id = et.event_type_id;

-- Detailed scoring view
CREATE VIEW detailed_scoring_view AS
SELECT 
    ds.score_id,
    ds.judge_id,
    ds.participant_id,
    ds.competition_id,
    ds.criteria_id,
    ds.score,
    ds.weighted_score,
    ds.comments,
    ds.submitted_at,
    j.judge_name,
    p.participant_name,
    p.performance_title,
    cc.criteria_name,
    cc.percentage,
    cc.max_score,
    c.competition_name,
    et.type_name,
    et.is_pageant
FROM detailed_scores ds
JOIN judges j ON ds.judge_id = j.judge_id
JOIN participants p ON ds.participant_id = p.participant_id
JOIN competitions c ON ds.competition_id = c.competition_id
JOIN event_types et ON c.event_type_id = et.event_type_id
JOIN competition_criteria cc ON ds.criteria_id = cc.criteria_id;

-- Overall scores view with rankings
CREATE VIEW overall_scores_view AS
SELECT 
    os.overall_score_id,
    os.judge_id,
    os.participant_id,
    os.competition_id,
    os.total_score,
    os.general_comments,
    os.submitted_at,
    j.judge_name,
    p.participant_name,
    p.performance_title,
    c.competition_name,
    et.type_name,
    et.is_pageant,
    RANK() OVER (PARTITION BY os.competition_id, os.judge_id ORDER BY os.total_score DESC) as rank_by_judge,
    AVG(os.total_score) OVER (PARTITION BY os.participant_id, os.competition_id) as average_score
FROM overall_scores os
JOIN judges j ON os.judge_id = j.judge_id
JOIN participants p ON os.participant_id = p.participant_id
JOIN competitions c ON os.competition_id = c.competition_id
JOIN event_types et ON c.event_type_id = et.event_type_id;

-- ================================================
-- 12. SUCCESS MESSAGE
-- ================================================
SELECT 'ENHANCED DATABASE SETUP COMPLETE!' as MESSAGE,
       'Features Added:' as FEATURES,
       '✓ Custom Event Types (Music, Dance, Art, Pageant)' as FEATURE_1,
       '✓ Multi-Criteria Detailed Scoring System' as FEATURE_2,
       '✓ Beauty Pageant Support with Special Fields' as FEATURE_3,
       '✓ Flexible Competition Management' as FEATURE_4,
       '✓ Advanced Reporting Views' as FEATURE_5;
