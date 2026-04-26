# 🚀 Arogya-Swarm - Quick Reference Card

**Keep this handy for daily development**

---

## ⚡ **Quick Start Commands**

### **Start Everything (Docker Setup)**
```bash
# Terminal 1 - Start databases
docker-compose up -d postgres redis

# Terminal 2 - Start backend
cd backend && source venv/bin/activate
uvicorn main:app --reload

# Terminal 3 - Start frontend
cd frontend && npm run dev
```

### **Stop Everything**
```bash
# Stop backend/frontend: Ctrl+C in their terminals
# Stop databases
docker-compose down
```

---

## 🔗 **Important URLs**

| Service | URL | Use |
|---------|-----|-----|
| **Frontend** | http://localhost:5173 | Main app |
| **Login** | http://localhost:5173/login | Login page |
| **API Docs** | http://localhost:8000/docs | API documentation |
| **API Health** | http://localhost:8000/health | Check backend |
| **Database** | localhost:5432 | PostgreSQL |
| **Redis** | localhost:6379 | Cache |

---

## 👤 **Demo Credentials**

```
Email: doctor4@hospital.com
Password: Pass1234
```

---

## 🧪 **Test Commands**

```bash
# Health check (all services)
./health-check.sh

# Test backend API
curl http://localhost:8000/health

# Test login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"doctor4@hospital.com","password":"Pass1234"}'

# Check database
docker exec arogya_postgres psql -U postgres -d arogya_swarm -c "SELECT COUNT(*) FROM users;"
```

---

## 🔧 **Common Tasks**

### **Update Dependencies**
```bash
# Backend
cd backend && source venv/bin/activate
pip install -r requirements.txt

# Frontend
cd frontend && npm install
```

### **Database Operations**
```bash
# Run migrations
docker exec -i arogya_postgres psql -U postgres -d arogya_swarm < database/schema.sql

# Access database shell
docker exec -it arogya_postgres psql -U postgres -d arogya_swarm

# Backup database
docker exec arogya_postgres pg_dump -U postgres arogya_swarm > backup.sql

# Restore database
docker exec -i arogya_postgres psql -U postgres -d arogya_swarm < backup.sql
```

### **Git Workflow**
```bash
# Start new feature
git checkout -b feature/name
git pull origin main

# Commit changes
git add .
git commit -m "Add: feature description"
git push origin feature/name

# Update from main
git checkout main
git pull origin main
git checkout feature/name
git merge main
```

---

## 🐛 **Troubleshooting**

| Problem | Solution |
|---------|----------|
| Port in use | `lsof -ti:8000 \| xargs kill -9` |
| Backend won't start | Check venv activated, reinstall deps |
| Frontend errors | `rm -rf node_modules && npm install` |
| Database error | `docker-compose restart postgres` |
| Can't login | Activate user in database |
| CORS error | Check FRONTEND_URL in backend/.env |

---

## 📝 **Environment Files**

### **backend/.env**
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/arogya_swarm
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=your-secret-key-min-32-chars
GOOGLE_API_KEY=your_api_key_here
FRONTEND_URL=http://localhost:5173
DEBUG=true
```

### **frontend/.env**
```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000
```

---

## 🔍 **View Logs**

```bash
# Backend
tail -f /tmp/backend.log

# Frontend
# Check browser console

# Database
docker logs arogya_postgres

# Redis
docker logs arogya_redis

# Follow logs in real-time
docker logs -f arogya_postgres
```

---

## 📊 **Useful Database Queries**

```sql
-- Count users
SELECT COUNT(*) FROM users;

-- List all users
SELECT email, role, status FROM users;

-- Activate user
UPDATE users SET status = 'active' WHERE email = 'user@example.com';

-- View beds
SELECT * FROM beds;

-- View staff
SELECT * FROM staff;

-- Check tables
\dt
```

---

## 🛠️ **Development Tools**

### **Backend Testing**
```bash
cd backend
pytest
pytest -v  # verbose
pytest tests/test_api.py  # specific file
```

### **Code Formatting**
```bash
# Backend (Python)
black .
isort .

# Frontend (JavaScript/TypeScript)
npm run lint
npm run format
```

### **API Testing**
```bash
# Using httpie
http GET http://localhost:8000/api/v1/beds

# Using curl
curl http://localhost:8000/api/v1/staff | jq
```

---

## 🎯 **API Endpoints Quick Reference**

### **Authentication**
- POST `/api/v1/auth/register` - Register
- POST `/api/v1/auth/login` - Login
- GET `/api/v1/auth/me` - Current user
- POST `/api/v1/auth/logout` - Logout

### **Hospital Management**
- GET `/api/v1/beds` - Bed availability
- GET `/api/v1/staff` - Staff status
- GET `/api/v1/inventory` - Inventory levels
- GET `/api/v1/recommendations` - AI recommendations

### **Features**
- GET `/api/v1/languages` - Supported languages
- POST `/api/v1/translate` - Translate text
- GET `/api/v1/rag/status` - Chatbot status
- POST `/api/v1/rag/query` - Ask chatbot
- GET `/api/v1/environment/aqi` - Air quality

---

## 🚨 **Emergency Commands**

```bash
# Nuclear option - reset everything
docker-compose down -v
rm -rf backend/venv frontend/node_modules
# Then run full setup again

# Reset database only
docker-compose down postgres
docker volume rm arogya_postgres_data
docker-compose up -d postgres
# Wait, then run migrations

# Clear all caches
docker exec arogya_redis redis-cli FLUSHALL
rm -rf backend/__pycache__ backend/**/__pycache__
npm cache clean --force
```

---

## 📚 **Documentation**

| File | Description |
|------|-------------|
| `TEAM_SETUP_GUIDE.md` | Full setup instructions |
| `AUTH_SYSTEM_README.md` | Authentication docs |
| `SYSTEM_HEALTH_REPORT.md` | Health status |
| `README.md` | Project overview |

---

## 💡 **Pro Tips**

- Use `tmux` or `screen` for multiple terminals
- Alias common commands in `.bashrc` or `.zshrc`
- Use VS Code workspace for project
- Install recommended VS Code extensions
- Keep `.env` files backed up (securely!)
- Run health check before committing

---

## ✅ **Daily Checklist**

**Before starting work:**
- [ ] Pull latest changes (`git pull`)
- [ ] Start databases (`docker-compose up -d`)
- [ ] Start backend (in venv)
- [ ] Start frontend
- [ ] Run health check
- [ ] Check if any deps updated

**Before committing:**
- [ ] Run tests
- [ ] Check linting
- [ ] Test changes locally
- [ ] Update documentation if needed
- [ ] Run health check

**End of day:**
- [ ] Commit and push changes
- [ ] Stop services (`Ctrl+C`, `docker-compose down`)
- [ ] Update team on progress

---

## 📞 **Get Help**

- Run: `./health-check.sh` to diagnose issues
- Check: Logs in `/tmp/` or Docker logs
- Read: `TEAM_SETUP_GUIDE.md` for details
- Ask: Team lead or #dev-help channel

---

**Print this page and keep it near your desk!** 📄

*Last Updated: 2026-04-10*
