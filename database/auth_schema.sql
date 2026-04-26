-- ============================================
-- AUTHENTICATION & USER MANAGEMENT SCHEMA
-- ============================================
-- Run this after schema.sql to add authentication tables

-- Enable UUID extension (if not already done)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS & AUTHENTICATION
-- ============================================

-- User Roles Enum
CREATE TYPE user_role AS ENUM ('admin', 'doctor', 'nurse', 'asha_worker', 'patient', 'pharmacist', 'lab_technician');

-- User Status Enum
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended', 'pending_verification');

-- Users Table (Main authentication table)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'patient',
    status user_status NOT NULL DEFAULT 'pending_verification',
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    last_login TIMESTAMP,
    failed_login_attempts INT DEFAULT 0,
    locked_until TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),

    -- Constraints
    CONSTRAINT check_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- User Profiles Table (Extended user information)
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    display_name VARCHAR(200),
    date_of_birth DATE,
    gender VARCHAR(20),
    profile_picture_url TEXT,
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    language_preference VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Doctors Table (Extended profile for doctors)
CREATE TABLE doctors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    staff_id UUID REFERENCES staff(id),
    license_number VARCHAR(50) UNIQUE NOT NULL,
    specialization VARCHAR(100),
    qualification VARCHAR(200),
    experience_years INT,
    consultation_fee DECIMAL(10, 2),
    available_for_telemedicine BOOLEAN DEFAULT TRUE,
    rating DECIMAL(3, 2) DEFAULT 0.0,
    total_consultations INT DEFAULT 0,
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ASHA Workers Table
CREATE TABLE asha_workers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    worker_id VARCHAR(50) UNIQUE NOT NULL,
    assigned_area VARCHAR(100),
    assigned_villages TEXT[], -- Array of village names
    supervisor_id UUID REFERENCES asha_workers(id),
    training_completion_date DATE,
    certification_number VARCHAR(50),
    active_cases INT DEFAULT 0,
    total_cases_handled INT DEFAULT 0,
    performance_rating DECIMAL(3, 2) DEFAULT 0.0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Patients Table (Full patient records)
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE SET NULL,
    patient_number VARCHAR(50) UNIQUE NOT NULL,
    blood_group VARCHAR(5),
    height_cm DECIMAL(5, 2),
    weight_kg DECIMAL(5, 2),
    known_allergies TEXT[],
    chronic_conditions TEXT[],
    current_medications TEXT[],
    insurance_provider VARCHAR(100),
    insurance_number VARCHAR(50),
    assigned_doctor_id UUID REFERENCES doctors(id),
    assigned_asha_worker_id UUID REFERENCES asha_workers(id),
    risk_score INT DEFAULT 0, -- 0-100, calculated by AI
    last_checkup_date DATE,
    next_appointment_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admins Table
CREATE TABLE admins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    admin_level VARCHAR(20) DEFAULT 'hospital', -- 'super', 'hospital', 'department'
    department VARCHAR(100),
    permissions JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- SESSION & TOKEN MANAGEMENT
-- ============================================

-- Refresh Tokens Table (for JWT refresh tokens)
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    revoked BOOLEAN DEFAULT FALSE,
    revoked_at TIMESTAMP,
    device_info TEXT,
    ip_address INET,

    -- Indexes
    CONSTRAINT unique_token UNIQUE(token_hash)
);

-- Password Reset Tokens
CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT unique_reset_token UNIQUE(token_hash)
);

-- Email Verification Tokens
CREATE TABLE email_verification_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT unique_verification_token UNIQUE(token_hash)
);

-- ============================================
-- AUDIT & SECURITY
-- ============================================

-- Audit Logs (HIPAA compliance)
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL, -- 'login', 'view_patient', 'update_record', etc
    resource_type VARCHAR(50), -- 'patient', 'prescription', 'bed', etc
    resource_id UUID,
    ip_address INET,
    user_agent TEXT,
    request_data JSONB,
    response_status INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Indexes
    CONSTRAINT check_action_not_empty CHECK (action <> '')
);

-- Login History
CREATE TABLE login_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    logout_time TIMESTAMP,
    ip_address INET,
    user_agent TEXT,
    device_type VARCHAR(50),
    location VARCHAR(100),
    success BOOLEAN DEFAULT TRUE,
    failure_reason TEXT
);

-- ============================================
-- PERMISSIONS & ROLES
-- ============================================

-- Permissions Table (granular permissions)
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    resource VARCHAR(50), -- 'patient', 'bed', 'inventory', etc
    action VARCHAR(50), -- 'create', 'read', 'update', 'delete', 'approve'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Role Permissions (Many-to-many)
CREATE TABLE role_permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    role user_role NOT NULL,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    granted_by UUID REFERENCES users(id),

    CONSTRAINT unique_role_permission UNIQUE(role, permission_id)
);

-- User Specific Permissions (Override role permissions)
CREATE TABLE user_permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    granted BOOLEAN DEFAULT TRUE, -- TRUE = grant, FALSE = revoke
    granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    granted_by UUID REFERENCES users(id),
    expires_at TIMESTAMP,

    CONSTRAINT unique_user_permission UNIQUE(user_id, permission_id)
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_doctors_user_id ON doctors(user_id);
CREATE INDEX idx_doctors_license ON doctors(license_number);
CREATE INDEX idx_asha_workers_user_id ON asha_workers(user_id);
CREATE INDEX idx_asha_workers_area ON asha_workers(assigned_area);
CREATE INDEX idx_patients_user_id ON patients(user_id);
CREATE INDEX idx_patients_number ON patients(patient_number);
CREATE INDEX idx_patients_doctor ON patients(assigned_doctor_id);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_expires ON refresh_tokens(expires_at);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_login_history_user ON login_history(user_id);
CREATE INDEX idx_login_history_time ON login_history(login_time DESC);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_doctors_updated_at BEFORE UPDATE ON doctors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_asha_workers_updated_at BEFORE UPDATE ON asha_workers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admins_updated_at BEFORE UPDATE ON admins
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- DEFAULT PERMISSIONS
-- ============================================

-- Insert default permissions
INSERT INTO permissions (name, description, resource, action) VALUES
    -- Patient permissions
    ('view_patients', 'View patient records', 'patient', 'read'),
    ('create_patients', 'Register new patients', 'patient', 'create'),
    ('update_patients', 'Update patient information', 'patient', 'update'),
    ('delete_patients', 'Delete patient records', 'patient', 'delete'),

    -- Medical records
    ('view_medical_records', 'View medical history', 'medical_record', 'read'),
    ('create_medical_records', 'Add medical records', 'medical_record', 'create'),
    ('update_medical_records', 'Update medical records', 'medical_record', 'update'),

    -- Prescriptions
    ('view_prescriptions', 'View prescriptions', 'prescription', 'read'),
    ('create_prescriptions', 'Create prescriptions', 'prescription', 'create'),
    ('approve_prescriptions', 'Approve prescriptions', 'prescription', 'approve'),

    -- Inventory
    ('view_inventory', 'View inventory', 'inventory', 'read'),
    ('update_inventory', 'Update inventory', 'inventory', 'update'),
    ('approve_orders', 'Approve supply orders', 'inventory', 'approve'),

    -- Bed management
    ('view_beds', 'View bed availability', 'bed', 'read'),
    ('assign_beds', 'Assign beds to patients', 'bed', 'update'),

    -- Staff management
    ('view_staff', 'View staff information', 'staff', 'read'),
    ('manage_staff', 'Manage staff assignments', 'staff', 'update'),

    -- Reports & Analytics
    ('view_reports', 'View reports and analytics', 'report', 'read'),
    ('export_data', 'Export system data', 'data', 'export'),

    -- System administration
    ('manage_users', 'Manage user accounts', 'user', 'update'),
    ('system_settings', 'Modify system settings', 'system', 'update')
ON CONFLICT (name) DO NOTHING;

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- Active Users View
CREATE VIEW active_users AS
SELECT
    u.id,
    u.email,
    u.role,
    up.first_name,
    up.last_name,
    u.last_login,
    u.created_at
FROM users u
LEFT JOIN user_profiles up ON u.id = up.user_id
WHERE u.status = 'active';

-- Doctor Directory View
CREATE VIEW doctor_directory AS
SELECT
    d.id as doctor_id,
    u.email,
    up.first_name || ' ' || up.last_name as full_name,
    d.specialization,
    d.qualification,
    d.experience_years,
    d.rating,
    d.available_for_telemedicine,
    d.consultation_fee
FROM doctors d
JOIN users u ON d.user_id = u.id
JOIN user_profiles up ON u.id = up.user_id
WHERE u.status = 'active';

-- Patient Overview View
CREATE VIEW patient_overview AS
SELECT
    p.id as patient_id,
    p.patient_number,
    up.first_name || ' ' || up.last_name as full_name,
    p.blood_group,
    p.risk_score,
    p.last_checkup_date,
    p.next_appointment_date,
    doc.first_name || ' ' || doc.last_name as assigned_doctor
FROM patients p
JOIN users u ON p.user_id = u.id
JOIN user_profiles up ON u.id = up.user_id
LEFT JOIN doctors d ON p.assigned_doctor_id = d.id
LEFT JOIN users doc_user ON d.user_id = doc_user.id
LEFT JOIN user_profiles doc ON doc_user.id = doc.user_id
WHERE u.status = 'active';

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE users IS 'Main authentication table for all system users';
COMMENT ON TABLE user_profiles IS 'Extended profile information for users';
COMMENT ON TABLE doctors IS 'Additional information specific to doctors';
COMMENT ON TABLE asha_workers IS 'ASHA worker specific information and assignments';
COMMENT ON TABLE patients IS 'Patient medical records and assignments';
COMMENT ON TABLE audit_logs IS 'HIPAA-compliant audit trail of all system actions';
COMMENT ON TABLE refresh_tokens IS 'JWT refresh tokens for session management';
