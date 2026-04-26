# 🚀 Arogya-Swarm - Team Setup Guide

**Quick Start Guide for Development Team**

This guide will help you set up and run the Arogya-Swarm project on your local machine in **under 15 minutes**.

---

## 📋 **Table of Contents**

1. [Prerequisites](#prerequisites)
2. [Quick Start (Recommended)](#quick-start-recommended)
3. [Manual Setup (Alternative)](#manual-setup-alternative)
4. [Configuration](#configuration)
5. [Running the Application](#running-the-application)
6. [Testing the Setup](#testing-the-setup)
7. [Troubleshooting](#troubleshooting)
8. [Team Collaboration Tips](#team-collaboration-tips)

---

## 📦 **Prerequisites**

### **Required Software:**

| Software | Version | Download Link | Purpose |
|----------|---------|---------------|---------|
| **Git** | Latest | https://git-scm.com | Version control |
| **Docker Desktop** | Latest | https://docker.com/products/docker-desktop | Database & Redis |
| **Python** | 3.11+ | https://python.org/downloads | Backend |
| **Node.js** | 18+ | https://nodejs.org | Frontend |

### **Optional (Recommended):**

| Software | Purpose |
|----------|---------|
| **VS Code** | Code editor with extensions |
| **Postman** | API testing |
| **pgAdmin** | Database management |

### **Check Your Installation:**

```bash
# Run these commands to verify installations
git --version          # Should show git version
docker --version       # Should show Docker version
python3 --version      # Should show Python 3.11+
node --version         # Should show Node 18+
npm --version          # Should show npm version
```

**If any command fails, install the missing software first!**

---

## 🚀 **Quick Start (Recommended)**

This is the **fastest way** to get started. Follow these steps:

### **Step 1: Clone the Repository**

```bash
# Clone the project
git clone https://github.com/YOUR-USERNAME/Arogya-Swarm.git

# Navigate to project directory
cd Arogya-Swarm
```

### **Step 2: Start Databases (Docker)**

```bash
# Start PostgreSQL and Redis
docker-compose up -d postgres redis

# Wait 10 seconds for databases to initialize
sleep 10

# Verify databases are running
docker ps
# You should see arogya_postgres and arogya_redis containers
```

### **Step 3: Set Up Backend**

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Initialize authentication database
docker exec -i arogya_postgres psql -U postgres -d arogya_swarm < ../database/auth_schema.sql

# Start backend server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Keep this terminal open!** Backend is now running.

### **Step 4: Set Up Frontend (New Terminal)**

Open a **new terminal window** and run:

```bash
# Navigate to project directory
cd Arogya-Swarm/frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start frontend server
npm run dev
```

**Keep this terminal open!** Frontend is now running.

### **Step 5: Access the Application**

Open your browser and visit:
- **Frontend**: http://localhost:5173
- **Login**: http://localhost:5173/login
- **API Docs**: http://localhost:8000/docs

**Demo Login:**
- Email: `doctor4@hospital.com`
- Password: `Pass1234`

**Done! 🎉** Your development environment is ready!

---

## 🛠️ **Manual Setup (Alternative)**

If you prefer manual setup or Docker is not available:

### **Step 1: Install PostgreSQL Locally**

**macOS (Homebrew):**
```bash
brew install postgresql@16
brew services start postgresql@16
createdb arogya_swarm
```

**Windows:**
1. Download from https://www.postgresql.org/download/windows/
2. Install and start PostgreSQL service
3. Create database `arogya_swarm`

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo -u postgres createdb arogya_swarm
```

### **Step 2: Install Redis Locally**

**macOS (Homebrew):**
```bash
brew install redis
brew services start redis
```

**Windows:**
1. Download from https://github.com/microsoftarchive/redis/releases
2. Install and start Redis service

**Linux (Ubuntu/Debian):**
```bash
sudo apt install redis-server
sudo systemctl start redis
```

### **Step 3: Configure Database Connection**

Edit `backend/.env`:
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/arogya_swarm
REDIS_URL=redis://localhost:6379/0
```

### **Step 4: Run Database Migrations**

```bash
cd backend
source venv/bin/activate

# Run schema
psql -U postgres -d arogya_swarm -f ../database/schema.sql
psql -U postgres -d arogya_swarm -f ../database/seed_data.sql
psql -U postgres -d arogya_swarm -f ../database/auth_schema.sql
```

Then continue with backend and frontend setup from Step 3 and 4 of Quick Start.

---

## ⚙️ **Configuration**

### **Backend Environment Variables**

Edit `backend/.env`:

```env
# ==================== DATABASE ====================
DATABASE_URL=postgresql://postgres:password@localhost:5432/arogya_swarm
REDIS_URL=redis://localhost:6379/0

# ==================== SECURITY ====================
SECRET_KEY=your-secret-key-change-in-production-min-32-characters
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# ==================== AI & APIs ====================
# Get from: https://makersuite.google.com/app/apikey
GOOGLE_API_KEY=your_gemini_api_key_here

# Optional APIs (can be added later)
OPENWEATHERMAP_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=

# ==================== APP SETTINGS ====================
FRONTEND_URL=http://localhost:5173
LOG_LEVEL=INFO
DEBUG=true
DEMO_MODE=true
```

### **Frontend Environment Variables**

Edit `frontend/.env`:

```env
# ==================== API CONFIGURATION ====================
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000

# ==================== FEATURE FLAGS ====================
VITE_ENABLE_OFFLINE_MODE=true
VITE_ENABLE_VOICE_INPUT=true
VITE_DEBUG_MODE=false
```

### **Getting API Keys (Optional):**

**Google Gemini (Free):**
1. Visit: https://makersuite.google.com/app/apikey
2. Sign in with Google
3. Click "Get API Key" → "Create API Key"
4. Copy and add to `backend/.env`

**Features unlocked:**
- AI-powered surge predictions
- Diagnostic assistance
- RAG chatbot

---

## 🏃 **Running the Application**

### **Option 1: Using Scripts (Easiest)**

```bash
# Start everything (from project root)
./start-all.sh   # If available

# Or manually in separate terminals:
```

### **Option 2: Manual Start**

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 3 - Databases (if using Docker):**
```bash
docker-compose up -d postgres redis
```

### **Verify Everything is Running:**

Run the health check script:
```bash
chmod +x health-check.sh
./health-check.sh
```

Expected output:
```
✅ Backend (FastAPI): Running
✅ Frontend (Vite): Running
✅ PostgreSQL: Running
✅ Redis: Running
...
Overall Health: 100%
🎉 System Status: HEALTHY
```

---

## ✅ **Testing the Setup**

### **1. Test Backend API**

```bash
# Health check
curl http://localhost:8000/health

# Should return: {"status":"healthy"}
```

### **2. Test Authentication**

```bash
# Login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"doctor4@hospital.com","password":"Pass1234"}'

# Should return access_token and refresh_token
```

### **3. Test Frontend**

Open browser and visit:
- http://localhost:5173/login
- Try demo login (doctor4@hospital.com / Pass1234)
- Should redirect to dashboard

### **4. Test Database**

```bash
# For Docker setup
docker exec arogya_postgres psql -U postgres -d arogya_swarm -c "SELECT COUNT(*) FROM users;"

# For local PostgreSQL
psql -U postgres -d arogya_swarm -c "SELECT COUNT(*) FROM users;"

# Should show at least 2 users
```

---

## 🐛 **Troubleshooting**

### **Problem: Docker containers won't start**

**Solution:**
```bash
# Check Docker is running
docker ps

# If not running, start Docker Desktop

# Remove old containers and restart
docker-compose down
docker-compose up -d postgres redis

# Check logs
docker logs arogya_postgres
docker logs arogya_redis
```

---

### **Problem: Backend fails to start with "ModuleNotFoundError"**

**Solution:**
```bash
# Make sure virtual environment is activated
source venv/bin/activate  # or venv\Scripts\activate

# Reinstall dependencies
pip install -r requirements.txt

# If specific package fails, install individually
pip install python-jose[cryptography]
pip install email-validator
```

---

### **Problem: Frontend shows "Failed to fetch"**

**Solution:**
```bash
# Check backend is running
curl http://localhost:8000/health

# Check CORS settings in backend/.env
FRONTEND_URL=http://localhost:5173

# Restart backend after changing .env
```

---

### **Problem: Database connection error**

**Solution:**
```bash
# For Docker setup
docker ps | grep postgres
# If container not running, start it
docker-compose up -d postgres

# Test connection
docker exec arogya_postgres pg_isready -U postgres

# For local setup
# Check PostgreSQL is running
# macOS: brew services list | grep postgresql
# Linux: sudo systemctl status postgresql
# Windows: Check Services app
```

---

### **Problem: Port already in use**

**Solution:**
```bash
# Find what's using the port
# Port 8000 (backend)
lsof -ti:8000 | xargs kill -9

# Port 5173 (frontend)
lsof -ti:5173 | xargs kill -9

# Port 5432 (postgres) - be careful!
lsof -ti:5432

# Then restart the services
```

---

### **Problem: "User account is not active" when logging in**

**Solution:**
```bash
# Activate the test user
docker exec arogya_postgres psql -U postgres -d arogya_swarm \
  -c "UPDATE users SET status = 'active' WHERE email = 'doctor4@hospital.com';"

# Or create a new active user via registration
# Then activate manually
```

---

### **Problem: npm install fails**

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install

# If on Windows and getting Python errors
npm install --ignore-scripts
```

---

### **Problem: Virtual environment not working on Windows**

**Solution:**
```powershell
# Use PowerShell (not CMD)
# If execution policy error
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Then activate
venv\Scripts\Activate.ps1
```

---

## 👥 **Team Collaboration Tips**

### **1. Git Workflow**

```bash
# Before starting work
git pull origin main

# Create a feature branch
git checkout -b feature/your-feature-name

# Make changes, then commit
git add .
git commit -m "Add: description of changes"

# Push to remote
git push origin feature/your-feature-name

# Create Pull Request on GitHub
```

### **2. Keep Dependencies Synced**

```bash
# After pulling latest code

# Backend - if requirements.txt changed
cd backend
pip install -r requirements.txt

# Frontend - if package.json changed
cd frontend
npm install
```

### **3. Database Migrations**

```bash
# If schema changed, run migrations
cd backend
psql -U postgres -d arogya_swarm < ../database/schema.sql
# Or if using Docker:
docker exec -i arogya_postgres psql -U postgres -d arogya_swarm < database/schema.sql
```

### **4. Environment Variables**

**Never commit `.env` files!**

- Keep `.env.example` updated with new variables
- Document any new API keys needed
- Share secrets securely (not in Git)

### **5. Running Tests**

```bash
# Backend tests
cd backend
pytest

# Frontend tests (if available)
cd frontend
npm test
```

---

## 📞 **Getting Help**

### **Quick Reference:**

| Issue | Command |
|-------|---------|
| Check all services | `./health-check.sh` |
| View backend logs | `tail -f /tmp/backend.log` |
| View frontend logs | Check browser console |
| View database logs | `docker logs arogya_postgres` |
| Reset database | `docker-compose down -v && docker-compose up -d` |
| Restart everything | Stop all terminals, run setup again |

### **Common URLs:**

| Resource | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| Login Page | http://localhost:5173/login |
| API Docs | http://localhost:8000/docs |
| API Health | http://localhost:8000/health |
| Database (if pgAdmin) | localhost:5432 |

### **Documentation:**

| Document | Description |
|----------|-------------|
| `README.md` | Project overview |
| `AUTH_SYSTEM_README.md` | Authentication guide |
| `FRONTEND_AUTH_README.md` | Frontend auth guide |
| `SYSTEM_HEALTH_REPORT.md` | System status |
| `TROUBLESHOOTING.md` | Detailed troubleshooting |

### **Team Communication:**

- **Slack/Discord**: [Your team channel]
- **Issue Tracker**: [GitHub Issues link]
- **Tech Lead**: [Contact info]
- **Documentation**: [Wiki/Confluence link]

---

## 🎯 **Quick Setup Summary**

**For the impatient developer:**

```bash
# 1. Clone
git clone [repo-url] && cd Arogya-Swarm

# 2. Start databases
docker-compose up -d postgres redis

# 3. Backend (Terminal 1)
cd backend && python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
docker exec -i arogya_postgres psql -U postgres -d arogya_swarm < ../database/auth_schema.sql
uvicorn main:app --reload

# 4. Frontend (Terminal 2)
cd frontend && npm install && cp .env.example .env
npm run dev

# 5. Open http://localhost:5173/login
# Login: doctor4@hospital.com / Pass1234
```

**Done in 5 minutes!** ⚡

---

## ✅ **Setup Checklist**

Use this checklist to verify your setup:

- [ ] Git installed and working
- [ ] Docker Desktop installed and running
- [ ] Python 3.11+ installed
- [ ] Node.js 18+ installed
- [ ] Repository cloned
- [ ] PostgreSQL container running
- [ ] Redis container running
- [ ] Backend virtual environment created
- [ ] Backend dependencies installed
- [ ] Backend `.env` configured
- [ ] Auth database schema applied
- [ ] Backend server running (port 8000)
- [ ] Frontend dependencies installed
- [ ] Frontend `.env` configured
- [ ] Frontend server running (port 5173)
- [ ] Health check passing (`./health-check.sh`)
- [ ] Can login to frontend
- [ ] Can access API docs

**All checked?** You're ready to code! 🚀

---

## 🎓 **Next Steps After Setup**

1. **Explore the Code:**
   - Check `backend/api/routes.py` for API endpoints
   - Check `frontend/src/components/` for UI components
   - Review database schema in `database/schema.sql`

2. **Read Documentation:**
   - `AUTH_SYSTEM_README.md` for authentication
   - `FRONTEND_AUTH_README.md` for frontend auth
   - API docs at http://localhost:8000/docs

3. **Make Your First Change:**
   - Create a feature branch
   - Make a small change
   - Test it locally
   - Submit a PR

4. **Join Team Sync:**
   - Attend team standups
   - Review other PRs
   - Share knowledge

---

## 💡 **Pro Tips**

**For Faster Development:**

1. **Use Hot Reload:**
   - Backend: `--reload` flag is already set
   - Frontend: Vite auto-reloads

2. **Use Multiple Terminals:**
   - Terminal 1: Backend
   - Terminal 2: Frontend
   - Terminal 3: Database commands
   - Terminal 4: Git operations

3. **Browser DevTools:**
   - Network tab for API calls
   - Console for errors
   - React DevTools for components

4. **VS Code Extensions:**
   - Python
   - ESLint
   - Prettier
   - Docker
   - PostgreSQL

5. **Keyboard Shortcuts:**
   - Backend logs: `Ctrl+C` to stop, `↑` to restart
   - Browser: `Cmd/Ctrl+Shift+R` for hard refresh

---

## 🎉 **You're All Set!**

Your development environment is ready. If you followed all steps, you should have:

- ✅ All services running
- ✅ Database populated
- ✅ Authentication working
- ✅ Frontend accessible
- ✅ API responding

**Happy Coding!** 🚀

---

*Last Updated: 2026-04-10*
*Maintained by: Development Team*
*Questions? Ask in #dev-help channel*
