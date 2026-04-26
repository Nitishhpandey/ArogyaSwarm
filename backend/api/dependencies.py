"""
API Dependencies
Authentication, authorization, rate limiting, and other middleware
"""

from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from typing import Optional
from jose import JWTError

from core.database import get_db
from core.config import settings
from services.auth_service import AuthService
from models.auth import User, UserRole, UserStatus


# ============================================
# SECURITY SCHEMES
# ============================================

# Bearer token security scheme
security = HTTPBearer()


# ============================================
# AUTHENTICATION DEPENDENCIES
# ============================================

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """
    Dependency to get the current authenticated user

    Args:
        credentials: Bearer token from Authorization header
        db: Database session

    Returns:
        Authenticated User object

    Raises:
        HTTPException: If token is invalid or user not found
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        # Verify token
        token = credentials.credentials
        payload = AuthService.verify_access_token(token)

        if payload is None:
            raise credentials_exception

        # Get user ID from token
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception

        # Fetch user from database
        user = AuthService.get_user_by_id(user_id, db)

        if user is None:
            raise credentials_exception

        # Check if user is active
        if user.status != UserStatus.active:
            # In demo mode, we allow pending_verification users to proceed
            if settings.DEMO_MODE and user.status == UserStatus.pending_verification:
                pass
            else:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="User account is not active"
                )

        return user

    except JWTError:
        raise credentials_exception


async def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """
    Dependency to ensure user is active

    Args:
        current_user: Current authenticated user

    Returns:
        Active user

    Raises:
        HTTPException: If user is inactive
    """
    if current_user.status != UserStatus.active:
        # In demo mode, we allow pending_verification users to proceed
        if settings.DEMO_MODE and current_user.status == UserStatus.pending_verification:
            return current_user
            
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )
    return current_user


async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db)
) -> Optional[User]:
    """
    Dependency for optional authentication (allows anonymous access)

    Args:
        credentials: Optional bearer token
        db: Database session

    Returns:
        User if authenticated, None otherwise
    """
    if not credentials:
        return None

    try:
        token = credentials.credentials
        payload = AuthService.verify_access_token(token)

        if payload is None:
            return None

        user_id: str = payload.get("sub")
        if user_id is None:
            return None

        user = AuthService.get_user_by_id(user_id, db)
        return user

    except:
        return None


# ============================================
# ROLE-BASED ACCESS CONTROL
# ============================================

class RoleChecker:
    """Dependency class for role-based access control"""

    def __init__(self, allowed_roles: list[UserRole]):
        self.allowed_roles = allowed_roles

    def __call__(self, user: User = Depends(get_current_active_user)) -> User:
        """
        Check if user has required role

        Args:
            user: Current authenticated user

        Returns:
            User if authorized

        Raises:
            HTTPException: If user doesn't have required role
        """
        if user.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access forbidden. Required roles: {[role.value for role in self.allowed_roles]}"
            )
        return user


# Role-specific dependencies
require_admin = RoleChecker([UserRole.admin])
require_doctor = RoleChecker([UserRole.admin, UserRole.doctor])
require_asha = RoleChecker([UserRole.admin, UserRole.asha_worker])
require_patient = RoleChecker([UserRole.admin, UserRole.patient])
require_medical_staff = RoleChecker([UserRole.admin, UserRole.doctor, UserRole.nurse])


# ============================================
# RATE LIMITING (Basic Implementation)
# ============================================

class RateLimiter:
    """Simple in-memory rate limiter"""

    def __init__(self, max_requests: int = 100, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = {}  # {ip: [(timestamp, count)]}

    async def __call__(self, request: Request):
        """
        Check rate limit for IP address

        Args:
            request: FastAPI request

        Raises:
            HTTPException: If rate limit exceeded
        """
        from datetime import datetime, timedelta

        # Get client IP
        client_ip = request.client.host

        # Clean old entries
        now = datetime.utcnow()
        cutoff = now - timedelta(seconds=self.window_seconds)

        if client_ip in self.requests:
            # Remove old requests
            self.requests[client_ip] = [
                (ts, count) for ts, count in self.requests[client_ip]
                if ts > cutoff
            ]

        # Count requests in window
        if client_ip not in self.requests:
            self.requests[client_ip] = []

        request_count = sum(count for _, count in self.requests[client_ip])

        if request_count >= self.max_requests:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Rate limit exceeded. Please try again later."
            )

        # Add current request
        self.requests[client_ip].append((now, 1))


# Rate limiter instances
rate_limit_strict = RateLimiter(max_requests=10, window_seconds=60)  # 10 req/min
rate_limit_normal = RateLimiter(max_requests=100, window_seconds=60)  # 100 req/min
rate_limit_relaxed = RateLimiter(max_requests=1000, window_seconds=60)  # 1000 req/min
