# 🚀 Quick Start Guide - Paws & Company

## Prerequisites

- ✅ Docker & Docker Compose installed
- ✅ Node.js 16+ installed
- ✅ npm 8+ installed

## First Time Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Database
```bash
npm run db:start
```

Wait for container to be ready (should see ✅ in logs)

### 3. Seed Database
```bash
npm run db:seed
```

This creates tables and adds sample data

### 4. Start Server
```bash
npm start
```

You should see:
```
╔════════════════════════════════════════════════════════╗
║                                                        ║
║        🐾 Paws & Company - Server Started 🐾           ║
║                                                        ║
╚════════════════════════════════════════════════════════╝

📍 Local Access:
   🌐 http://localhost:3001
```

### 5. Visit the App
- **Main Site:** http://localhost:3001
- **Admin Login:** http://localhost:3001/admin/login
  - Email: `admin@pawsco.com`
  - Password: `password123`

---

## Useful Commands

| Command | Purpose |
|---------|---------|
| `npm start` | Start the server |
| `npm run dev` | Start with auto-reload (requires nodemon) |
| `npm run db:reset` | Reset database (⚠️ clears all data) |
| `npm run db:logs` | View database logs |
| `npm run db:shell` | Access PostgreSQL shell |
| `npm run db:health` | Check database health |
| `npm run db:diagnose` | Full system diagnostics |
| `npm run db:stop` | Stop database container |

---

## Troubleshooting

### Port Already in Use
```bash
# Find what's using port 3001
lsof -i :3001

# Kill the process
kill -9 <PID>
```

### Database Won't Connect
```bash
# Check Docker is running
docker ps

# Check container logs
npm run db:logs

# Restart database
npm run db:restart

# Or full reset
npm run db:reset
```

### Container Keeps Crashing
```bash
# View detailed logs
docker compose logs postgres

# Clean everything and start fresh
npm run db:clean
docker compose down -v
npm run db:start
```

### Permission Denied (Linux/WSL)
```bash
# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Then try again
npm run db:start
```

---

## Auto-Detection Features

✅ **Automatic Port Detection**
- Scans for available ports starting from 3001
- Falls back to next port if in use

✅ **Automatic Host Detection**
- Docker: Uses all interfaces (0.0.0.0)
- WSL/VM: Uses explicit localhost (127.0.0.1)
- Local Dev: Uses hostname (localhost)

✅ **Automatic Database Host Detection**
- Docker: Uses service name `postgres`
- Local: Uses `127.0.0.1`
- Custom: Respects `DB_HOST` from `.env`

---

## Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `NODE_ENV` | `development` | Environment mode |
| `DB_HOST` | `127.0.0.1` | Database host |
| `DB_PORT` | `5432` | Database port |
| `DB_USER` | `pawsco_user` | Database user |
| `DB_PASS` | `pawsco_secure_password_123` | Database password |
| `DB_NAME` | `pawsco_dev` | Database name |
| `PORT` | `3001` | App server port |

---

## Project Structure

```
group-project-ApolloTheG0d/
├── bin/
│   ├── www                  ← Server entry point
│   └── port-finder.js       ← Port/host detection
├── db/
│   ├── pool.js              ← Database connection
│   └── seed.js              ← Data seeding
├── routes/                  ← API routes
├── views/                   ← EJS templates
├── public/                  ← Static HTML/CSS/JS
├── middleware/              ← Express middleware
├── scripts/                 ← Utility scripts
├── docker-compose.yml       ← Container config
├── package.json             ← Dependencies
└── .env                     ← Environment config
```

---

## Need Help?

Run diagnostics:
```bash
npm run db:diagnose
```

This will check:
- ✅ Docker status
- ✅ Container health
- ✅ Database connectivity
- ✅ Port availability
- ✅ Environment variables
- ✅ Network configuration

---

Happy coding! 🐾