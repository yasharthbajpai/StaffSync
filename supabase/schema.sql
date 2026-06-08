-- ============================================================
-- HR Performance Tracker — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name text NOT NULL,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'manager', 'hr', 'ceo')),
  department text NOT NULL DEFAULT 'General',
  join_date date NOT NULL DEFAULT CURRENT_DATE,
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

-- Attendance table
CREATE TABLE IF NOT EXISTS attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  check_in timestamptz,
  check_out timestamptz,
  hours_worked numeric(5,2),
  status text NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'half-day', 'on-leave')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(employee_id, date)
);

-- Daily tasks table
CREATE TABLE IF NOT EXISTS daily_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  primary_task text NOT NULL,
  working_on text NOT NULL DEFAULT '',
  expected_free_time time,
  completion_percent int NOT NULL DEFAULT 0 CHECK (completion_percent >= 0 AND completion_percent <= 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(employee_id, date)
);

-- Feedback table
CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  given_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  punctuality_rating int NOT NULL CHECK (punctuality_rating BETWEEN 1 AND 5),
  work_quality_rating int NOT NULL CHECK (work_quality_rating BETWEEN 1 AND 5),
  communication_rating int NOT NULL CHECK (communication_rating BETWEEN 1 AND 5),
  teamwork_rating int NOT NULL CHECK (teamwork_rating BETWEEN 1 AND 5),
  initiative_rating int NOT NULL CHECK (initiative_rating BETWEEN 1 AND 5),
  overall_rating numeric(3,1),
  remarks text NOT NULL DEFAULT '',
  goals_next_month text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Leaves table
CREATE TABLE IF NOT EXISTS leaves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  from_date date NOT NULL,
  to_date date NOT NULL,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approved_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ============================================================
-- Auto-create profile on signup trigger
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'employee')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- Row Level Security
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaves ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS text AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- PROFILES policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT USING (get_user_role() IN ('manager', 'hr', 'ceo'));

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "HR can insert profiles" ON profiles
  FOR INSERT WITH CHECK (get_user_role() IN ('hr', 'ceo'));

-- ATTENDANCE policies
CREATE POLICY "Employees can manage own attendance" ON attendance
  FOR ALL USING (employee_id = auth.uid());

CREATE POLICY "Admins can view all attendance" ON attendance
  FOR SELECT USING (get_user_role() IN ('manager', 'hr', 'ceo'));

-- DAILY TASKS policies
CREATE POLICY "Employees can manage own tasks" ON daily_tasks
  FOR ALL USING (employee_id = auth.uid());

CREATE POLICY "Admins can view all tasks" ON daily_tasks
  FOR SELECT USING (get_user_role() IN ('manager', 'hr', 'ceo'));

CREATE POLICY "Admins can update tasks" ON daily_tasks
  FOR UPDATE USING (get_user_role() IN ('manager', 'hr', 'ceo'));

-- FEEDBACK policies
CREATE POLICY "Employees can view own feedback" ON feedback
  FOR SELECT USING (employee_id = auth.uid());

CREATE POLICY "Admins can view all feedback" ON feedback
  FOR SELECT USING (get_user_role() IN ('manager', 'hr', 'ceo'));

CREATE POLICY "Admins can insert feedback" ON feedback
  FOR INSERT WITH CHECK (get_user_role() IN ('manager', 'hr', 'ceo'));

-- LEAVES policies
CREATE POLICY "Employees can manage own leaves" ON leaves
  FOR ALL USING (employee_id = auth.uid());

CREATE POLICY "Admins can view all leaves" ON leaves
  FOR SELECT USING (get_user_role() IN ('manager', 'hr', 'ceo'));

CREATE POLICY "Admins can update leaves" ON leaves
  FOR UPDATE USING (get_user_role() IN ('manager', 'hr', 'ceo'));
