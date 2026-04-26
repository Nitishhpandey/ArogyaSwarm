"""
Authentication API Routes
Handles user registration, login, logout, token refresh, and password management
"""

from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

from core.database import get_db
from services.auth_service import AuthService
from api.dependencies import get_current_user, get_current_active_user, rate_limit_strict
from models.auth import User, UserRole, UserStatus


# ============================================
# ROUTER
# ============================================

router = APIRouter(prefix="/auth", tags=["authentication"])


# ============================================
# REQUEST/RESPONSE MODELS
# ============================================

class RegisterRequest(BaseModel):
    """User registration request"""
    email: EmailStr
    password: str = Field(..., min_length=8, description="Minimum 8 characters")
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    phone: Optional[str] = Field(None, pattern=r'^\+?[1-9]\d{1,14}$')
    role: UserRole = UserRole.patient
    date_of_birth: Optional[str] = None
    gender: Optional[str] = None

    # Role-specific fields
    license_number: Optional[str] = None  # For doctors
    specialization: Optional[str] = None  # For doctors
    worker_id: Optional[str] = None  # For ASHA workers
    assigned_area: Optional[str] = None  # For ASHA workers
    patient_number: Optional[str] = None  # For patients


class LoginRequest(BaseModel):
    """User login request"""
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    """Authentication token response"""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int = 1800  # 30 minutes


class RefreshTokenRequest(BaseModel):
    """Refresh token request"""
    refresh_token: str


class LogoutRequest(BaseModel):
    """Logout request"""
    refresh_token: str


class ChangePasswordRequest(BaseModel):
    """Change password request"""
    old_password: str
    new_password: str = Field(..., min_length=8)


class ForgotPasswordRequest(BaseModel):
    """Forgot password request"""
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    """Reset password request"""
    token: str
    new_password: str = Field(..., min_length=8)


class UserResponse(BaseModel):
    """User information response"""
    id: str
    email: str
    role: str
    status: str
    email_verified: bool
    created_at: datetime
    profile: Optional[dict] = None

    class Config:
        from_attributes = True


# ============================================
# AUTHENTICATION ENDPOINTS
# ============================================

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_user(
    request: RegisterRequest,
    db: Session = Depends(get_db)
):
    """
    Register a new user

    - **email**: Valid email address (unique)
    - **password**: Minimum 8 characters
    - **first_name**: User's first name
    - **last_name**: User's last name
    - **phone**: Optional phone number
    - **role**: User role (default: patient)
    """
    # Check if email already exists
    if AuthService.get_user_by_email(request.email, db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Check if phone already exists
    if request.phone and AuthService.get_user_by_phone(request.phone, db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number already registered"
        )

    # Create user
    user = AuthService.register_user(
        email=request.email,
        password=request.password,
        role=request.role,
        first_name=request.first_name,
        last_name=request.last_name,
        phone=request.phone,
        db=db,
        date_of_birth=request.date_of_birth,
        gender=request.gender
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create user"
        )

    # Create role-specific profile
    role_data = {}

    if request.role == UserRole.doctor and request.license_number:
        role_data = {
            "license_number": request.license_number,
            "specialization": request.specialization
        }
        AuthService.create_role_specific_profile(user, role_data, db)

    elif request.role == UserRole.asha_worker and request.worker_id:
        role_data = {
            "worker_id": request.worker_id,
            "assigned_area": request.assigned_area
        }
        AuthService.create_role_specific_profile(user, role_data, db)

    elif request.role == UserRole.patient and request.patient_number:
        role_data = {
            "patient_number": request.patient_number
        }
        AuthService.create_role_specific_profile(user, role_data, db)

    # Return user data
    return UserResponse(
        id=str(user.id),
        email=user.email,
        role=user.role.value,
        status=user.status.value,
        email_verified=user.email_verified,
        created_at=user.created_at,
        profile={
            "first_name": request.first_name,
            "last_name": request.last_name
        }
    )


@router.post("/login", response_model=TokenResponse)
async def login(
    request: LoginRequest,
    req: Request,
    db: Session = Depends(get_db)
):
    """
    Authenticate user and return access/refresh tokens

    - **email**: User email
    - **password**: User password
    """
    # Authenticate user
    user = AuthService.authenticate_user(request.email, request.password, db)

    if not user:
        # Log failed attempt
        failed_user = AuthService.get_user_by_email(request.email, db)
        if failed_user:
            AuthService.log_login(
                user_id=str(failed_user.id),
                success=False,
                ip_address=req.client.host if req.client else None,
                user_agent=req.headers.get("user-agent"),
                failure_reason="Invalid password",
                db=db
            )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create access token
    access_token = AuthService.create_access_token(
        data={
            "sub": str(user.id),
            "email": user.email,
            "role": user.role.value
        }
    )

    # Create refresh token
    refresh_token = AuthService.create_refresh_token(
        user_id=str(user.id),
        db=db,
        device_info=req.headers.get("user-agent"),
        ip_address=req.client.host if req.client else None
    )

    # Log successful login
    AuthService.log_login(
        user_id=str(user.id),
        success=True,
        ip_address=req.client.host if req.client else None,
        user_agent=req.headers.get("user-agent"),
        db=db
    )

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        expires_in=AuthService.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh_access_token(
    request: RefreshTokenRequest,
    req: Request,
    db: Session = Depends(get_db)
):
    """
    Refresh access token using refresh token

    - **refresh_token**: Valid refresh token
    """
    # Verify refresh token
    token_record = AuthService.verify_refresh_token(request.refresh_token, db)

    if not token_record:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token"
        )

    # Get user
    user = AuthService.get_user_by_id(str(token_record.user_id), db)

    if not user or user.status != UserStatus.active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive"
        )

    # Create new access token
    access_token = AuthService.create_access_token(
        data={
            "sub": str(user.id),
            "email": user.email,
            "role": user.role.value
        }
    )

    # Optionally create new refresh token (rotation)
    new_refresh_token = AuthService.create_refresh_token(
        user_id=str(user.id),
        db=db,
        device_info=req.headers.get("user-agent"),
        ip_address=req.client.host if req.client else None
    )

    # Revoke old refresh token
    AuthService.revoke_refresh_token(request.refresh_token, db)

    return TokenResponse(
        access_token=access_token,
        refresh_token=new_refresh_token,
        token_type="bearer",
        expires_in=AuthService.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )


@router.post("/logout")
async def logout(
    request: LogoutRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Logout user by revoking refresh token

    - **refresh_token**: Refresh token to revoke
    """
    # Revoke refresh token
    revoked = AuthService.revoke_refresh_token(request.refresh_token, db)

    if not revoked:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid refresh token"
        )

    return {"message": "Logged out successfully"}


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_active_user)
):
    """
    Get current authenticated user information
    """
    profile_data = None
    if current_user.profile:
        profile_data = {
            "first_name": current_user.profile.first_name,
            "last_name": current_user.profile.last_name,
            "display_name": current_user.profile.display_name,
            "phone": current_user.phone,
            "city": current_user.profile.city
        }

    return UserResponse(
        id=str(current_user.id),
        email=current_user.email,
        role=current_user.role.value,
        status=current_user.status.value,
        email_verified=current_user.email_verified,
        created_at=current_user.created_at,
        profile=profile_data
    )


@router.post("/change-password")
async def change_password(
    request: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Change user password

    - **old_password**: Current password
    - **new_password**: New password (minimum 8 characters)
    """
    from services.auth_service import verify_password

    # Verify old password
    if not verify_password(request.old_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect current password"
        )

    # Change password
    success = AuthService.change_password(str(current_user.id), request.new_password, db)

    if not success:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to change password"
        )

    # Log audit
    AuthService.log_audit(
        user_id=str(current_user.id),
        action="change_password",
        db=db
    )

    return {"message": "Password changed successfully"}


@router.post("/forgot-password")
async def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    """
    Request password reset

    - **email**: User email
    """
    # Check if user exists
    user = AuthService.get_user_by_email(request.email, db)

    # Always return success to prevent email enumeration
    if not user:
        return {"message": "If the email exists, a password reset link has been sent"}

    # TODO: Generate reset token and send email
    # For now, just return success message

    return {"message": "If the email exists, a password reset link has been sent"}


@router.get("/verify-token")
async def verify_token(
    current_user: User = Depends(get_current_user)
):
    """
    Verify if access token is valid
    """
    return {
        "valid": True,
        "user_id": str(current_user.id),
        "email": current_user.email,
        "role": current_user.role.value
    }
