"""
Authentication Service
Handles user authentication, JWT tokens, password hashing, and session management
"""

from datetime import datetime, timedelta
from typing import Optional, Dict, Any
import secrets
import hashlib
import bcrypt
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from models.auth import (
    User, UserProfile, RefreshToken, LoginHistory, AuditLog,
    UserRole, UserStatus, Doctor, ASHAWorker, Patient, Admin
)
from core.config import settings


# ============================================
# PASSWORD HASHING
# ============================================

def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    # Convert password to bytes and hash
    password_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt(rounds=12)
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode('utf-8')


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against a hash"""
    password_bytes = plain_password.encode('utf-8')
    hashed_bytes = hashed_password.encode('utf-8')
    return bcrypt.checkpw(password_bytes, hashed_bytes)


# ============================================
# JWT TOKEN MANAGEMENT
# ============================================

class AuthService:
    """Authentication service for user management and JWT tokens"""

    # JWT Configuration
    SECRET_KEY = settings.SECRET_KEY if hasattr(settings, 'SECRET_KEY') else "your-secret-key-change-in-production"
    ALGORITHM = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES = 30
    REFRESH_TOKEN_EXPIRE_DAYS = 7

    @staticmethod
    def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
        """
        Create a JWT access token

        Args:
            data: Payload data to encode
            expires_delta: Optional expiration time override

        Returns:
            Encoded JWT token string
        """
        to_encode = data.copy()

        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=AuthService.ACCESS_TOKEN_EXPIRE_MINUTES)

        to_encode.update({
            "exp": expire,
            "iat": datetime.utcnow(),
            "type": "access"
        })

        encoded_jwt = jwt.encode(to_encode, AuthService.SECRET_KEY, algorithm=AuthService.ALGORITHM)
        return encoded_jwt

    @staticmethod
    def create_refresh_token(
        user_id: str,
        db: Session,
        device_info: Optional[str] = None,
        ip_address: Optional[str] = None
    ) -> str:
        """
        Create and store a refresh token

        Args:
            user_id: User UUID
            db: Database session
            device_info: Optional device information
            ip_address: Optional IP address

        Returns:
            Refresh token string
        """
        # Generate random token
        token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(token.encode()).hexdigest()

        # Create refresh token record
        refresh_token = RefreshToken(
            user_id=user_id,
            token_hash=token_hash,
            expires_at=datetime.utcnow() + timedelta(days=AuthService.REFRESH_TOKEN_EXPIRE_DAYS),
            device_info=device_info,
            ip_address=ip_address
        )

        db.add(refresh_token)
        db.commit()

        return token

    @staticmethod
    def verify_access_token(token: str) -> Optional[Dict[str, Any]]:
        """
        Verify and decode an access token

        Args:
            token: JWT token string

        Returns:
            Decoded token payload or None if invalid
        """
        try:
            payload = jwt.decode(token, AuthService.SECRET_KEY, algorithms=[AuthService.ALGORITHM])

            # Check token type
            if payload.get("type") != "access":
                return None

            return payload
        except JWTError:
            return None

    @staticmethod
    def verify_refresh_token(token: str, db: Session) -> Optional[RefreshToken]:
        """
        Verify a refresh token

        Args:
            token: Refresh token string
            db: Database session

        Returns:
            RefreshToken object or None if invalid
        """
        token_hash = hashlib.sha256(token.encode()).hexdigest()

        refresh_token = db.query(RefreshToken).filter(
            RefreshToken.token_hash == token_hash,
            RefreshToken.revoked == False,
            RefreshToken.expires_at > datetime.utcnow()
        ).first()

        return refresh_token

    @staticmethod
    def revoke_refresh_token(token: str, db: Session) -> bool:
        """
        Revoke a refresh token

        Args:
            token: Refresh token string
            db: Database session

        Returns:
            True if revoked, False otherwise
        """
        token_hash = hashlib.sha256(token.encode()).hexdigest()

        refresh_token = db.query(RefreshToken).filter(
            RefreshToken.token_hash == token_hash
        ).first()

        if refresh_token:
            refresh_token.revoked = True
            refresh_token.revoked_at = datetime.utcnow()
            db.commit()
            return True

        return False

    # ============================================
    # USER AUTHENTICATION
    # ============================================

    @staticmethod
    def authenticate_user(email: str, password: str, db: Session) -> Optional[User]:
        """
        Authenticate a user with email and password

        Args:
            email: User email
            password: Plain text password
            db: Database session

        Returns:
            User object if authenticated, None otherwise
        """
        # Ensure email is lowercase
        email = email.lower()
        user = db.query(User).filter(User.email == email).first()

        if not user:
            return None

        # Check if account is locked
        if user.locked_until and user.locked_until > datetime.utcnow():
            return None

        # Verify password
        if not verify_password(password, user.password_hash):
            # Increment failed attempts
            user.failed_login_attempts += 1

            # Lock account after 5 failed attempts for 30 minutes
            if user.failed_login_attempts >= 5:
                user.locked_until = datetime.utcnow() + timedelta(minutes=30)

            db.commit()
            return None

        # Reset failed attempts on successful login
        user.failed_login_attempts = 0
        user.locked_until = None
        user.last_login = datetime.utcnow()
        db.commit()

        return user

    @staticmethod
    def register_user(
        email: str,
        password: str,
        role: UserRole,
        first_name: str,
        last_name: str,
        phone: Optional[str] = None,
        db: Session = None,
        **profile_data
    ) -> Optional[User]:
        """
        Register a new user

        Args:
            email: User email
            password: Plain text password
            role: User role
            first_name: First name
            last_name: Last name
            phone: Optional phone number
            db: Database session
            **profile_data: Additional profile data

        Returns:
            Created User object or None if error
        """
        # Ensure email is lowercase
        email = email.lower()

        # Check if user already exists
        existing_user = db.query(User).filter(
            (User.email == email) | (User.phone == phone if phone else False)
        ).first()

        if existing_user:
            return None

        # Create user
        user = User(
            email=email,
            password_hash=hash_password(password),
            role=role,
            phone=phone,
            status=UserStatus.pending_verification
        )

        db.add(user)
        db.flush()  # Get user ID

        # Create user profile
        profile = UserProfile(
            user_id=user.id,
            first_name=first_name,
            last_name=last_name,
            **profile_data
        )

        db.add(profile)
        db.commit()
        db.refresh(user)

        return user

    @staticmethod
    def create_role_specific_profile(
        user: User,
        role_data: Dict[str, Any],
        db: Session
    ) -> bool:
        """
        Create role-specific profile (Doctor, ASHA, Patient, Admin)

        Args:
            user: User object
            role_data: Role-specific data
            db: Database session

        Returns:
            True if created, False otherwise
        """
        try:
            if user.role == UserRole.doctor:
                doctor = Doctor(
                    user_id=user.id,
                    **role_data
                )
                db.add(doctor)

            elif user.role == UserRole.asha_worker:
                asha_worker = ASHAWorker(
                    user_id=user.id,
                    **role_data
                )
                db.add(asha_worker)

            elif user.role == UserRole.patient:
                patient = Patient(
                    user_id=user.id,
                    **role_data
                )
                db.add(patient)

            elif user.role == UserRole.admin:
                admin = Admin(
                    user_id=user.id,
                    **role_data
                )
                db.add(admin)

            db.commit()
            return True

        except Exception as e:
            db.rollback()
            print(f"Error creating role-specific profile: {e}")
            return False

    # ============================================
    # AUDIT & LOGGING
    # ============================================

    @staticmethod
    def log_login(
        user_id: str,
        success: bool,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        failure_reason: Optional[str] = None,
        db: Session = None
    ):
        """
        Log login attempt

        Args:
            user_id: User UUID
            success: Whether login was successful
            ip_address: Optional IP address
            user_agent: Optional user agent string
            failure_reason: Optional failure reason
            db: Database session
        """
        login_record = LoginHistory(
            user_id=user_id,
            success=success,
            ip_address=ip_address,
            user_agent=user_agent,
            failure_reason=failure_reason
        )

        db.add(login_record)
        db.commit()

    @staticmethod
    def log_audit(
        user_id: str,
        action: str,
        resource_type: Optional[str] = None,
        resource_id: Optional[str] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        request_data: Optional[Dict] = None,
        response_status: Optional[int] = None,
        db: Session = None
    ):
        """
        Create audit log entry (HIPAA compliance)

        Args:
            user_id: User UUID
            action: Action performed
            resource_type: Type of resource accessed
            resource_id: ID of resource
            ip_address: Optional IP address
            user_agent: Optional user agent
            request_data: Optional request data
            response_status: Optional HTTP status code
            db: Database session
        """
        audit_log = AuditLog(
            user_id=user_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            ip_address=ip_address,
            user_agent=user_agent,
            request_data=request_data,
            response_status=response_status
        )

        db.add(audit_log)
        db.commit()

    # ============================================
    # USER MANAGEMENT
    # ============================================

    @staticmethod
    def get_user_by_id(user_id: str, db: Session) -> Optional[User]:
        """Get user by ID"""
        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def get_user_by_email(email: str, db: Session) -> Optional[User]:
        """Get user by email"""
        return db.query(User).filter(User.email == email.lower()).first()

    @staticmethod
    def get_user_by_phone(phone: str, db: Session) -> Optional[User]:
        """Get user by phone"""
        return db.query(User).filter(User.phone == phone).first()

    @staticmethod
    def update_user_status(user_id: str, status: UserStatus, db: Session) -> bool:
        """Update user status"""
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            user.status = status
            db.commit()
            return True
        return False

    @staticmethod
    def verify_email(user_id: str, db: Session) -> bool:
        """Mark user email as verified"""
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            user.email_verified = True
            user.status = UserStatus.active
            db.commit()
            return True
        return False

    @staticmethod
    def change_password(user_id: str, new_password: str, db: Session) -> bool:
        """Change user password"""
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            user.password_hash = hash_password(new_password)
            db.commit()
            return True
        return False
