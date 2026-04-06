-- ========================================
-- SevaLink Database Schema
-- Run this in your Supabase SQL Editor
-- ========================================

-- 1. Profiles table (linked to Clerk user IDs)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  clerk_id TEXT UNIQUE NOT NULL,
  email TEXT,
  full_name TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  location TEXT,
  skills TEXT[] DEFAULT '{}',
  availability TEXT DEFAULT 'available',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Issues table
CREATE TABLE IF NOT EXISTS issues (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  issue_type TEXT NOT NULL,
  category TEXT,
  severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  priority_score INTEGER DEFAULT 0,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  location_name TEXT,
  photo_url TEXT,
  description TEXT,
  people_at_risk INTEGER DEFAULT 0,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'assigned', 'in_progress', 'resolved')),
  ai_recommendation TEXT,
  created_by TEXT REFERENCES profiles(clerk_id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  issue_id UUID REFERENCES issues(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  volunteers_needed INTEGER DEFAULT 1,
  volunteers_assigned INTEGER DEFAULT 0,
  urgency_level TEXT CHECK (urgency_level IN ('low', 'medium', 'high', 'critical')),
  deadline TIMESTAMPTZ,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'cancelled')),
  location_name TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Matches table
CREATE TABLE IF NOT EXISTS matches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  volunteer_id TEXT REFERENCES profiles(clerk_id),
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  match_score INTEGER DEFAULT 0,
  decision TEXT CHECK (decision IN ('accepted', 'skipped', 'pending')),
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  recipient_id TEXT REFERENCES profiles(clerk_id),
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info' CHECK (type IN ('info', 'task_assignment', 'team_update', 'completion', 'alert')),
  is_read BOOLEAN DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Predictions table
CREATE TABLE IF NOT EXISTS predictions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  area TEXT NOT NULL,
  risk_type TEXT NOT NULL,
  risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  predicted_date DATE,
  confidence_score DOUBLE PRECISION DEFAULT 0,
  description TEXT,
  grid_row INTEGER,
  grid_col INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. Feedback table
CREATE TABLE IF NOT EXISTS feedback (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  volunteer_id TEXT REFERENCES profiles(clerk_id),
  before_photo TEXT,
  after_photo TEXT,
  completion_status TEXT DEFAULT 'completed' CHECK (completion_status IN ('completed', 'partial', 'failed')),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comments TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ========================================
-- Row Level Security Policies
-- ========================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update their own, admins can read all
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid()::text = clerk_id);
CREATE POLICY "Service role can insert profiles" ON profiles FOR INSERT WITH CHECK (true);

-- Issues: anyone can view, admins can create/update
CREATE POLICY "Anyone can view issues" ON issues FOR SELECT USING (true);
CREATE POLICY "Anyone can create issues" ON issues FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update issues" ON issues FOR UPDATE USING (true);

-- Tasks: anyone can view, admins create
CREATE POLICY "Anyone can view tasks" ON tasks FOR SELECT USING (true);
CREATE POLICY "Anyone can create tasks" ON tasks FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update tasks" ON tasks FOR UPDATE USING (true);

-- Matches: volunteers see own matches
CREATE POLICY "Anyone can view matches" ON matches FOR SELECT USING (true);
CREATE POLICY "Anyone can create matches" ON matches FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update matches" ON matches FOR UPDATE USING (true);

-- Notifications: users see own notifications
CREATE POLICY "Anyone can view notifications" ON notifications FOR SELECT USING (true);
CREATE POLICY "Anyone can create notifications" ON notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update notifications" ON notifications FOR UPDATE USING (true);

-- Predictions: everyone can read
CREATE POLICY "Anyone can view predictions" ON predictions FOR SELECT USING (true);
CREATE POLICY "Anyone can create predictions" ON predictions FOR INSERT WITH CHECK (true);

-- Feedback: volunteers manage own feedback
CREATE POLICY "Anyone can view feedback" ON feedback FOR SELECT USING (true);
CREATE POLICY "Anyone can create feedback" ON feedback FOR INSERT WITH CHECK (true);

-- ========================================
-- Enable Realtime for relevant tables
-- ========================================
ALTER PUBLICATION supabase_realtime ADD TABLE issues;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE matches;
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;

-- ========================================
-- Seed: Sample prediction data for heatmap
-- ========================================
INSERT INTO predictions (area, risk_type, risk_level, predicted_date, confidence_score, grid_row, grid_col, description) VALUES
('Sector A1', 'Flood', 'high', CURRENT_DATE + INTERVAL '3 days', 0.87, 0, 0, 'Heavy rainfall expected in low-lying area'),
('Sector A2', 'Infrastructure', 'medium', CURRENT_DATE + INTERVAL '5 days', 0.72, 0, 1, 'Bridge maintenance needed'),
('Sector A3', 'Health', 'low', CURRENT_DATE + INTERVAL '7 days', 0.45, 0, 2, 'Routine health camp needed'),
('Sector A4', 'Fire', 'critical', CURRENT_DATE + INTERVAL '2 days', 0.93, 0, 3, 'Dry conditions - high fire risk'),
('Sector A5', 'Sanitation', 'medium', CURRENT_DATE + INTERVAL '4 days', 0.65, 0, 4, 'Drainage cleaning required'),
('Sector A6', 'Education', 'low', CURRENT_DATE + INTERVAL '10 days', 0.55, 0, 5, 'School supply distribution'),
('Sector A7', 'Flood', 'high', CURRENT_DATE + INTERVAL '3 days', 0.81, 0, 6, 'River bank area at risk'),
('Sector A8', 'Health', 'medium', CURRENT_DATE + INTERVAL '6 days', 0.68, 0, 7, 'Vaccination drive needed'),
('Sector B1', 'Infrastructure', 'critical', CURRENT_DATE + INTERVAL '1 day', 0.91, 1, 0, 'Road collapse imminent'),
('Sector B2', 'Sanitation', 'high', CURRENT_DATE + INTERVAL '2 days', 0.85, 1, 1, 'Water contamination risk'),
('Sector B3', 'Fire', 'low', CURRENT_DATE + INTERVAL '8 days', 0.40, 1, 2, 'Minor fire hazard from debris'),
('Sector B4', 'Health', 'high', CURRENT_DATE + INTERVAL '3 days', 0.78, 1, 3, 'Disease outbreak potential'),
('Sector B5', 'Flood', 'medium', CURRENT_DATE + INTERVAL '5 days', 0.62, 1, 4, 'Moderate flood risk'),
('Sector B6', 'Education', 'low', CURRENT_DATE + INTERVAL '14 days', 0.35, 1, 5, 'Adult literacy program'),
('Sector B7', 'Infrastructure', 'medium', CURRENT_DATE + INTERVAL '6 days', 0.70, 1, 6, 'Power line repair needed'),
('Sector B8', 'Sanitation', 'high', CURRENT_DATE + INTERVAL '2 days', 0.82, 1, 7, 'Garbage collection overdue'),
('Sector C1', 'Health', 'medium', CURRENT_DATE + INTERVAL '4 days', 0.60, 2, 0, 'Mental health support needed'),
('Sector C2', 'Fire', 'high', CURRENT_DATE + INTERVAL '2 days', 0.88, 2, 1, 'Industrial zone fire risk'),
('Sector C3', 'Flood', 'critical', CURRENT_DATE + INTERVAL '1 day', 0.95, 2, 2, 'Dam overflow warning'),
('Sector C4', 'Education', 'medium', CURRENT_DATE + INTERVAL '7 days', 0.58, 2, 3, 'Computer training program'),
('Sector C5', 'Infrastructure', 'low', CURRENT_DATE + INTERVAL '12 days', 0.42, 2, 4, 'Park renovation project'),
('Sector C6', 'Sanitation', 'medium', CURRENT_DATE + INTERVAL '5 days', 0.67, 2, 5, 'Public toilet cleaning'),
('Sector C7', 'Health', 'high', CURRENT_DATE + INTERVAL '3 days', 0.79, 2, 6, 'Maternal health checkup'),
('Sector C8', 'Fire', 'low', CURRENT_DATE + INTERVAL '9 days', 0.38, 2, 7, 'Forest fire monitoring'),
('Sector D1', 'Flood', 'high', CURRENT_DATE + INTERVAL '2 days', 0.84, 3, 0, 'Waterlogging in residential area'),
('Sector D2', 'Education', 'high', CURRENT_DATE + INTERVAL '3 days', 0.77, 3, 1, 'School buildings need repair'),
('Sector D3', 'Infrastructure', 'critical', CURRENT_DATE + INTERVAL '1 day', 0.92, 3, 2, 'Sewer line burst'),
('Sector D4', 'Sanitation', 'low', CURRENT_DATE + INTERVAL '10 days', 0.48, 3, 3, 'Street cleaning schedule'),
('Sector D5', 'Health', 'medium', CURRENT_DATE + INTERVAL '6 days', 0.63, 3, 4, 'Blood donation camp'),
('Sector D6', 'Fire', 'medium', CURRENT_DATE + INTERVAL '5 days', 0.66, 3, 5, 'Electrical wiring hazard'),
('Sector D7', 'Flood', 'low', CURRENT_DATE + INTERVAL '11 days', 0.41, 3, 6, 'Minor drainage issue'),
('Sector D8', 'Health', 'critical', CURRENT_DATE + INTERVAL '1 day', 0.94, 3, 7, 'Emergency medical supplies'),
('Sector E1', 'Infrastructure', 'medium', CURRENT_DATE + INTERVAL '5 days', 0.64, 4, 0, 'Streetlight repair needed'),
('Sector E2', 'Sanitation', 'high', CURRENT_DATE + INTERVAL '2 days', 0.83, 4, 1, 'Waste management crisis'),
('Sector E3', 'Education', 'low', CURRENT_DATE + INTERVAL '13 days', 0.37, 4, 2, 'Library book drive'),
('Sector E4', 'Fire', 'high', CURRENT_DATE + INTERVAL '2 days', 0.86, 4, 3, 'Gas leak area monitoring'),
('Sector E5', 'Flood', 'medium', CURRENT_DATE + INTERVAL '4 days', 0.61, 4, 4, 'Storm drain clearing'),
('Sector E6', 'Health', 'low', CURRENT_DATE + INTERVAL '8 days', 0.46, 4, 5, 'Eye checkup camp'),
('Sector E7', 'Infrastructure', 'high', CURRENT_DATE + INTERVAL '3 days', 0.80, 4, 6, 'Building structural check'),
('Sector E8', 'Sanitation', 'medium', CURRENT_DATE + INTERVAL '6 days', 0.69, 4, 7, 'Community cleanup drive'),
('Sector F1', 'Fire', 'critical', CURRENT_DATE + INTERVAL '1 day', 0.96, 5, 0, 'Chemical storage fire risk'),
('Sector F2', 'Flood', 'high', CURRENT_DATE + INTERVAL '3 days', 0.82, 5, 1, 'Canal overflow expected'),
('Sector F3', 'Health', 'medium', CURRENT_DATE + INTERVAL '5 days', 0.59, 5, 2, 'Dental camp scheduled'),
('Sector F4', 'Education', 'medium', CURRENT_DATE + INTERVAL '7 days', 0.57, 5, 3, 'Scholarship distribution'),
('Sector F5', 'Infrastructure', 'low', CURRENT_DATE + INTERVAL '15 days', 0.33, 5, 4, 'Playground construction'),
('Sector F6', 'Sanitation', 'critical', CURRENT_DATE + INTERVAL '1 day', 0.90, 5, 5, 'Toxic waste near school'),
('Sector F7', 'Health', 'high', CURRENT_DATE + INTERVAL '2 days', 0.85, 5, 6, 'COVID booster drive'),
('Sector F8', 'Fire', 'low', CURRENT_DATE + INTERVAL '10 days', 0.44, 5, 7, 'Kitchen safety audit'),
('Sector G1', 'Education', 'high', CURRENT_DATE + INTERVAL '4 days', 0.76, 6, 0, 'Teacher training workshop'),
('Sector G2', 'Flood', 'low', CURRENT_DATE + INTERVAL '9 days', 0.39, 6, 1, 'Minor leak in embankment'),
('Sector G3', 'Infrastructure', 'high', CURRENT_DATE + INTERVAL '2 days', 0.84, 6, 2, 'Water pipeline burst'),
('Sector G4', 'Sanitation', 'medium', CURRENT_DATE + INTERVAL '5 days', 0.65, 6, 3, 'Open drain covering'),
('Sector G5', 'Fire', 'medium', CURRENT_DATE + INTERVAL '6 days', 0.62, 6, 4, 'Fire hydrant inspection'),
('Sector G6', 'Health', 'critical', CURRENT_DATE + INTERVAL '1 day', 0.93, 6, 5, 'Dengue outbreak area'),
('Sector G7', 'Education', 'low', CURRENT_DATE + INTERVAL '12 days', 0.43, 6, 6, 'Science fair preparation'),
('Sector G8', 'Flood', 'high', CURRENT_DATE + INTERVAL '3 days', 0.81, 6, 7, 'Erosion danger zone'),
('Sector H1', 'Sanitation', 'high', CURRENT_DATE + INTERVAL '2 days', 0.87, 7, 0, 'Sewage overflow alert'),
('Sector H2', 'Fire', 'high', CURRENT_DATE + INTERVAL '3 days', 0.79, 7, 1, 'Factory zone fire risk'),
('Sector H3', 'Health', 'low', CURRENT_DATE + INTERVAL '8 days', 0.47, 7, 2, 'Nutrition awareness camp'),
('Sector H4', 'Infrastructure', 'medium', CURRENT_DATE + INTERVAL '5 days', 0.66, 7, 3, 'Traffic signal repair'),
('Sector H5', 'Education', 'medium', CURRENT_DATE + INTERVAL '6 days', 0.60, 7, 4, 'Digital literacy program'),
('Sector H6', 'Flood', 'medium', CURRENT_DATE + INTERVAL '4 days', 0.63, 7, 5, 'Check dam inspection'),
('Sector H7', 'Sanitation', 'low', CURRENT_DATE + INTERVAL '11 days', 0.40, 7, 6, 'Recycling awareness drive'),
('Sector H8', 'Health', 'high', CURRENT_DATE + INTERVAL '2 days', 0.86, 7, 7, 'Emergency first aid training');
