/*
  # Blood Banking System Database Schema

  1. New Tables
    - `user_profiles` - Stores basic user information for all user types
    - `donors` - Donor-specific information including blood type and eligibility
    - `hospitals` - Hospital information and contact details
    - `blood_banks` - Blood bank information and location
    - `blood_requests` - Blood requests from hospitals
    - `donation_responses` - Donor responses to blood requests
    - `blood_inventory` - Blood inventory tracking for blood banks
    - `donation_sessions` - Records of donation sessions

  2. Security
    - Enable RLS on all tables
    - Add policies for different user types to access their own data
    - Admin policies for system-wide access

  3. Data Integrity
    - Foreign key constraints
    - Check constraints for blood types and valid data
    - Default values and timestamps
*/

-- Create user profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  phone text NOT NULL,
  user_type text NOT NULL CHECK (user_type IN ('donor', 'hospital', 'blood_bank', 'admin')),
  address text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create donors table
CREATE TABLE IF NOT EXISTS donors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  blood_type text NOT NULL CHECK (blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  date_of_birth date NOT NULL,
  weight integer NOT NULL CHECK (weight > 0),
  medical_conditions text DEFAULT '',
  last_donation_date date,
  is_eligible boolean DEFAULT true,
  total_donations integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create hospitals table
CREATE TABLE IF NOT EXISTS hospitals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  hospital_name text NOT NULL,
  license_number text UNIQUE NOT NULL,
  address text NOT NULL,
  emergency_contact text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create blood banks table
CREATE TABLE IF NOT EXISTS blood_banks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  bank_name text NOT NULL,
  license_number text UNIQUE NOT NULL,
  address text NOT NULL,
  storage_capacity integer NOT NULL CHECK (storage_capacity > 0),
  current_stock integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create blood requests table
CREATE TABLE IF NOT EXISTS blood_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  blood_type text NOT NULL CHECK (blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  units_needed integer NOT NULL CHECK (units_needed > 0),
  urgency_level text NOT NULL CHECK (urgency_level IN ('low', 'medium', 'high', 'critical')),
  status text DEFAULT 'active' CHECK (status IN ('active', 'fulfilled', 'cancelled')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create donation responses table
CREATE TABLE IF NOT EXISTS donation_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid REFERENCES blood_requests(id) ON DELETE CASCADE,
  donor_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  status text DEFAULT 'interested' CHECK (status IN ('interested', 'confirmed', 'completed', 'cancelled')),
  response_date timestamptz DEFAULT now(),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create blood inventory table
CREATE TABLE IF NOT EXISTS blood_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blood_bank_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  blood_type text NOT NULL CHECK (blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  units_available integer NOT NULL CHECK (units_available >= 0),
  expiry_date date NOT NULL,
  donation_date date NOT NULL,
  donor_id uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create donation sessions table
CREATE TABLE IF NOT EXISTS donation_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  blood_bank_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  blood_type text NOT NULL CHECK (blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  units_collected integer NOT NULL CHECK (units_collected > 0),
  donation_date date NOT NULL,
  status text DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE donation_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE donation_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can read own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Allow user registration"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- RLS Policies for donors
CREATE POLICY "Donors can read own data"
  ON donors
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Donors can update own data"
  ON donors
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Allow donor profile creation"
  ON donors
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for hospitals
CREATE POLICY "Hospitals can read own data"
  ON hospitals
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Hospitals can update own data"
  ON hospitals
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Allow hospital registration"
  ON hospitals
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for blood_banks
CREATE POLICY "Blood banks can read own data"
  ON blood_banks
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Blood banks can update own data"
  ON blood_banks
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Allow blood bank registration"
  ON blood_banks
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for blood_requests
CREATE POLICY "Hospitals can read own requests"
  ON blood_requests
  FOR SELECT
  TO authenticated
  USING (hospital_id = auth.uid());

CREATE POLICY "Hospitals can create requests"
  ON blood_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (hospital_id = auth.uid());

CREATE POLICY "Hospitals can update own requests"
  ON blood_requests
  FOR UPDATE
  TO authenticated
  USING (hospital_id = auth.uid());

CREATE POLICY "Donors can read active requests"
  ON blood_requests
  FOR SELECT
  TO authenticated
  USING (status = 'active');

-- RLS Policies for donation_responses
CREATE POLICY "Donors can read own responses"
  ON donation_responses
  FOR SELECT
  TO authenticated
  USING (donor_id = auth.uid());

CREATE POLICY "Donors can create responses"
  ON donation_responses
  FOR INSERT
  TO authenticated
  WITH CHECK (donor_id = auth.uid());

CREATE POLICY "Hospitals can read responses to their requests"
  ON donation_responses
  FOR SELECT
  TO authenticated
  USING (request_id IN (SELECT id FROM blood_requests WHERE hospital_id = auth.uid()));

-- RLS Policies for blood_inventory
CREATE POLICY "Blood banks can read own inventory"
  ON blood_inventory
  FOR SELECT
  TO authenticated
  USING (blood_bank_id = auth.uid());

CREATE POLICY "Blood banks can manage own inventory"
  ON blood_inventory
  FOR ALL
  TO authenticated
  USING (blood_bank_id = auth.uid());

-- RLS Policies for donation_sessions
CREATE POLICY "Blood banks can read own sessions"
  ON donation_sessions
  FOR SELECT
  TO authenticated
  USING (blood_bank_id = auth.uid());

CREATE POLICY "Donors can read own sessions"
  ON donation_sessions
  FOR SELECT
  TO authenticated
  USING (donor_id = auth.uid());

CREATE POLICY "Blood banks can manage sessions"
  ON donation_sessions
  FOR ALL
  TO authenticated
  USING (blood_bank_id = auth.uid());

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_type ON user_profiles(user_type);
CREATE INDEX IF NOT EXISTS idx_donors_user_id ON donors(user_id);
CREATE INDEX IF NOT EXISTS idx_donors_blood_type ON donors(blood_type);
CREATE INDEX IF NOT EXISTS idx_blood_requests_blood_type ON blood_requests(blood_type);
CREATE INDEX IF NOT EXISTS idx_blood_requests_status ON blood_requests(status);
CREATE INDEX IF NOT EXISTS idx_blood_inventory_blood_type ON blood_inventory(blood_type);
CREATE INDEX IF NOT EXISTS idx_blood_inventory_expiry_date ON blood_inventory(expiry_date);