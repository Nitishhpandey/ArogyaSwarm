#!/bin/bash

# Arogya-Swarm Health Check Script
# Usage: ./health-check.sh

echo "========================================"
echo "  AROGYA-SWARM HEALTH CHECK"
echo "========================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counters
PASS=0
FAIL=0
WARN=0

# Function to check service
check_service() {
    local name=$1
    local command=$2

    if eval "$command" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ $name: Running${NC}"
        ((PASS++))
        return 0
    else
        echo -e "${RED}❌ $name: Not Running${NC}"
        ((FAIL++))
        return 1
    fi
}

# Function to check API endpoint
check_api() {
    local name=$1
    local url=$2
    local expected=$3

    response=$(curl -s "$url")
    if echo "$response" | grep -q "$expected"; then
        echo -e "${GREEN}✅ $name: Working${NC}"
        ((PASS++))
        return 0
    else
        echo -e "${RED}❌ $name: Failed${NC}"
        ((FAIL++))
        return 1
    fi
}

# Check Services
echo "📋 CHECKING SERVICES..."
echo ""

check_service "Backend (FastAPI)" "pgrep -f 'uvicorn main:app'"
check_service "Frontend (Vite)" "pgrep -f 'vite'"
check_service "PostgreSQL" "docker ps | grep arogya_postgres | grep -q healthy"
check_service "Redis" "docker ps | grep arogya_redis | grep -q healthy"

echo ""
echo "📋 CHECKING API ENDPOINTS..."
echo ""

check_api "Health Endpoint" "http://localhost:8000/health" "healthy"
check_api "Root Endpoint" "http://localhost:8000/" "operational"
check_api "Beds API" "http://localhost:8000/api/v1/beds" "ER"
check_api "Staff API" "http://localhost:8000/api/v1/staff" "total"
check_api "Inventory API" "http://localhost:8000/api/v1/inventory" "Oxygen"

echo ""
echo "📋 CHECKING FRONTEND ROUTES..."
echo ""

check_api "Landing Page" "http://localhost:5173/" "<!DOCTYPE html"
check_api "Login Page" "http://localhost:5173/login" "<!DOCTYPE html"
check_api "Register Page" "http://localhost:5173/register" "<!DOCTYPE html"

echo ""
echo "📋 CHECKING DATABASE..."
echo ""

# Check database connection
if docker exec arogya_postgres pg_isready -U postgres > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Database Connection: Healthy${NC}"
    ((PASS++))

    # Count tables
    table_count=$(docker exec arogya_postgres psql -U postgres -d arogya_swarm -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null | tr -d ' ')
    if [ "$table_count" -ge 25 ]; then
        echo -e "${GREEN}✅ Database Tables: $table_count tables${NC}"
        ((PASS++))
    else
        echo -e "${YELLOW}⚠️  Database Tables: Only $table_count tables${NC}"
        ((WARN++))
    fi
else
    echo -e "${RED}❌ Database Connection: Failed${NC}"
    ((FAIL++))
fi

echo ""
echo "📋 CHECKING AUTHENTICATION..."
echo ""

# Test login
login_response=$(curl -s -X POST http://localhost:8000/api/v1/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"doctor4@hospital.com","password":"Pass1234"}' 2>/dev/null)

if echo "$login_response" | grep -q "access_token"; then
    echo -e "${GREEN}✅ Authentication: Login Working${NC}"
    ((PASS++))

    # Extract token and test protected endpoint
    token=$(echo "$login_response" | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])" 2>/dev/null)
    if [ -n "$token" ]; then
        user_response=$(curl -s http://localhost:8000/api/v1/auth/me -H "Authorization: Bearer $token" 2>/dev/null)
        if echo "$user_response" | grep -q "doctor4@hospital.com"; then
            echo -e "${GREEN}✅ Protected Routes: Working${NC}"
            ((PASS++))
        else
            echo -e "${RED}❌ Protected Routes: Failed${NC}"
            ((FAIL++))
        fi
    fi
else
    echo -e "${RED}❌ Authentication: Login Failed${NC}"
    ((FAIL++))
fi

# Summary
echo ""
echo "========================================"
echo "  SUMMARY"
echo "========================================"
echo ""
echo -e "${GREEN}✅ Passed: $PASS${NC}"
echo -e "${YELLOW}⚠️  Warnings: $WARN${NC}"
echo -e "${RED}❌ Failed: $FAIL${NC}"
echo ""

# Overall status
TOTAL=$((PASS + FAIL + WARN))
SUCCESS_RATE=$((PASS * 100 / TOTAL))

echo "Overall Health: $SUCCESS_RATE%"
echo ""

if [ $FAIL -eq 0 ]; then
    echo -e "${GREEN}🎉 System Status: HEALTHY${NC}"
    exit 0
elif [ $FAIL -le 2 ]; then
    echo -e "${YELLOW}⚠️  System Status: DEGRADED${NC}"
    exit 1
else
    echo -e "${RED}❌ System Status: UNHEALTHY${NC}"
    exit 2
fi
