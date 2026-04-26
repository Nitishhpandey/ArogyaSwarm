"""
Authentication Models
Defines User, UserProfile, Doctor, ASHA Worker, Patient, and Admin models
"""

from sqlalchemy import Column, String, Boolean, Integer, DateTime, Date, DECIMAL, Text, ARRAY, Enum as SQLEnum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, INET, JSONB
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum

from core.database import Base


# ============================================
# ENUMS
# ============================================

class UserRole(str, enum.Enum):
    """User role enumeration"""
    admin = "admin"
    doctor = "doctor"
    nurse = "nurse"
    asha_worker = "asha_worker"
    patient = "patient"
    pharmacist = "pharmacist"
    lab_technician = "lab_technician"


class UserStatus(str, enum.Enum):
    """User status enumeration"""
    active = "active"
    inactive = "inactive"
    suspended = "suspended"
    pending_verification = "pending_verification"


# ============================================
# MODELS
# ============================================

class User(Base):
    """Main user authentication model"""
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    phone = Column(String(20), unique=True, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(SQLEnum(UserRole), nullable=False, default=UserRole.patient, index=True)
    status = Column(SQLEnum(UserStatus), nullable=False, default=UserStatus.pending_verification, index=True)
    email_verified = Column(Boolean, default=False)
    phone_verified = Column(Boolean, default=False)
    last_login = Column(DateTime)
    failed_login_attempts = Column(Integer, default=0)
    locked_until = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    created_by = Column(UUID(as_uuid=True), ForeignKey('users.id'))

    # Relationships
    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    doctor = relationship("Doctor", back_populates="user", uselist=False, cascade="all, delete-orphan")
    asha_worker = relationship("ASHAWorker", back_populates="user", uselist=False, cascade="all, delete-orphan")
    patient = relationship("Patient", back_populates="user", uselist=False, cascade="all, delete-orphan")
    admin = relationship("Admin", back_populates="user", uselist=False, cascade="all, delete-orphan")
    refresh_tokens = relationship("RefreshToken", back_populates="user", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="user", cascade="all, delete-orphan")
    login_history = relationship("LoginHistory", back_populates="user", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<User {self.email} ({self.role.value})>"


class UserProfile(Base):
    """Extended user profile information"""
    __tablename__ = "user_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False, index=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    display_name = Column(String(200))
    date_of_birth = Column(Date)
    gender = Column(String(20))
    profile_picture_url = Column(Text)
    address = Column(Text)
    city = Column(String(100))
    state = Column(String(100))
    pincode = Column(String(10))
    emergency_contact_name = Column(String(100))
    emergency_contact_phone = Column(String(20))
    language_preference = Column(String(10), default='en')
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="profile")

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"

    def __repr__(self):
        return f"<UserProfile {self.full_name}>"


class Doctor(Base):
    """Doctor-specific information"""
    __tablename__ = "doctors"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False, index=True)
    staff_id = Column(UUID(as_uuid=True), ForeignKey('staff.id'))
    license_number = Column(String(50), unique=True, nullable=False, index=True)
    specialization = Column(String(100))
    qualification = Column(String(200))
    experience_years = Column(Integer)
    consultation_fee = Column(DECIMAL(10, 2))
    available_for_telemedicine = Column(Boolean, default=True)
    rating = Column(DECIMAL(3, 2), default=0.0)
    total_consultations = Column(Integer, default=0)
    bio = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="doctor")
    patients = relationship("Patient", back_populates="assigned_doctor")

    def __repr__(self):
        return f"<Doctor {self.license_number} - {self.specialization}>"


class ASHAWorker(Base):
    """ASHA Worker information"""
    __tablename__ = "asha_workers"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False, index=True)
    worker_id = Column(String(50), unique=True, nullable=False)
    assigned_area = Column(String(100), index=True)
    assigned_villages = Column(ARRAY(Text))
    supervisor_id = Column(UUID(as_uuid=True), ForeignKey('asha_workers.id'))
    training_completion_date = Column(Date)
    certification_number = Column(String(50))
    active_cases = Column(Integer, default=0)
    total_cases_handled = Column(Integer, default=0)
    performance_rating = Column(DECIMAL(3, 2), default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="asha_worker")
    patients = relationship("Patient", back_populates="assigned_asha_worker")
    supervised_workers = relationship("ASHAWorker", remote_side=[supervisor_id])

    def __repr__(self):
        return f"<ASHAWorker {self.worker_id} - {self.assigned_area}>"


class Patient(Base):
    """Patient medical records"""
    __tablename__ = "patients"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='SET NULL'), unique=True, index=True)
    patient_number = Column(String(50), unique=True, nullable=False, index=True)
    blood_group = Column(String(5))
    height_cm = Column(DECIMAL(5, 2))
    weight_kg = Column(DECIMAL(5, 2))
    known_allergies = Column(ARRAY(Text))
    chronic_conditions = Column(ARRAY(Text))
    current_medications = Column(ARRAY(Text))
    insurance_provider = Column(String(100))
    insurance_number = Column(String(50))
    assigned_doctor_id = Column(UUID(as_uuid=True), ForeignKey('doctors.id'), index=True)
    assigned_asha_worker_id = Column(UUID(as_uuid=True), ForeignKey('asha_workers.id'))
    risk_score = Column(Integer, default=0)  # 0-100
    last_checkup_date = Column(Date)
    next_appointment_date = Column(Date)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="patient")
    assigned_doctor = relationship("Doctor", back_populates="patients")
    assigned_asha_worker = relationship("ASHAWorker", back_populates="patients")

    def __repr__(self):
        return f"<Patient {self.patient_number}>"


class Admin(Base):
    """Administrator information"""
    __tablename__ = "admins"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False, index=True)
    admin_level = Column(String(20), default='hospital')  # 'super', 'hospital', 'department'
    department = Column(String(100))
    permissions = Column(JSONB, default={})
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="admin")

    def __repr__(self):
        return f"<Admin {self.admin_level}>"


# ============================================
# TOKEN & SESSION MODELS
# ============================================

class RefreshToken(Base):
    """JWT Refresh tokens"""
    __tablename__ = "refresh_tokens"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    token_hash = Column(String(255), unique=True, nullable=False)
    expires_at = Column(DateTime, nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    revoked = Column(Boolean, default=False)
    revoked_at = Column(DateTime)
    device_info = Column(Text)
    ip_address = Column(INET)

    # Relationships
    user = relationship("User", back_populates="refresh_tokens")

    def __repr__(self):
        return f"<RefreshToken {self.id} - {'Revoked' if self.revoked else 'Active'}>"


class PasswordResetToken(Base):
    """Password reset tokens"""
    __tablename__ = "password_reset_tokens"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    token_hash = Column(String(255), unique=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<PasswordResetToken {self.id}>"


class EmailVerificationToken(Base):
    """Email verification tokens"""
    __tablename__ = "email_verification_tokens"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    token_hash = Column(String(255), unique=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<EmailVerificationToken {self.id}>"


# ============================================
# AUDIT & SECURITY MODELS
# ============================================

class AuditLog(Base):
    """Audit trail for HIPAA compliance"""
    __tablename__ = "audit_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id'), index=True)
    action = Column(String(100), nullable=False, index=True)
    resource_type = Column(String(50))
    resource_id = Column(UUID(as_uuid=True))
    ip_address = Column(INET)
    user_agent = Column(Text)
    request_data = Column(JSONB)
    response_status = Column(Integer)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    # Relationships
    user = relationship("User", back_populates="audit_logs")

    def __repr__(self):
        return f"<AuditLog {self.action} by User {self.user_id}>"


class LoginHistory(Base):
    """Login/logout tracking"""
    __tablename__ = "login_history"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    login_time = Column(DateTime, default=datetime.utcnow, index=True)
    logout_time = Column(DateTime)
    ip_address = Column(INET)
    user_agent = Column(Text)
    device_type = Column(String(50))
    location = Column(String(100))
    success = Column(Boolean, default=True)
    failure_reason = Column(Text)

    # Relationships
    user = relationship("User", back_populates="login_history")

    def __repr__(self):
        return f"<LoginHistory User {self.user_id} at {self.login_time}>"


# ============================================
# PERMISSIONS MODELS
# ============================================

class Permission(Base):
    """System permissions"""
    __tablename__ = "permissions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(Text)
    resource = Column(String(50))  # 'patient', 'bed', 'inventory', etc
    action = Column(String(50))  # 'create', 'read', 'update', 'delete', 'approve'
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<Permission {self.name}>"


class RolePermission(Base):
    """Role-based permissions"""
    __tablename__ = "role_permissions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    role = Column(SQLEnum(UserRole), nullable=False)
    permission_id = Column(UUID(as_uuid=True), ForeignKey('permissions.id', ondelete='CASCADE'), nullable=False)
    granted_at = Column(DateTime, default=datetime.utcnow)
    granted_by = Column(UUID(as_uuid=True), ForeignKey('users.id'))

    def __repr__(self):
        return f"<RolePermission {self.role.value}>"


class UserPermission(Base):
    """User-specific permission overrides"""
    __tablename__ = "user_permissions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    permission_id = Column(UUID(as_uuid=True), ForeignKey('permissions.id', ondelete='CASCADE'), nullable=False)
    granted = Column(Boolean, default=True)  # TRUE = grant, FALSE = revoke
    granted_at = Column(DateTime, default=datetime.utcnow)
    granted_by = Column(UUID(as_uuid=True), ForeignKey('users.id'))
    expires_at = Column(DateTime)

    def __repr__(self):
        return f"<UserPermission User {self.user_id}>"
