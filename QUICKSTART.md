# 🚀 Quick Start Guide - Paws & Company

## Prerequisites

- ✅ Node.js 16+ installed
- ✅ npm 8+ installed
- ✅ PostgreSQL installed locally

## ⚡ Fast Setup (Recommended)

Run one command to set up everything:

```bash
npm run setup
```

This will:
- Install all dependencies
- Create `.env` file
- Create and configure the database
- Seed initial services
- Create admin user

Then start the server:
```bash
npm start
```

**Admin Credentials:**
- Email: `admin@pawsco.com`
- Password: `password123`

---

## 📝 Manual Setup (Alternative)

If you prefer to set up step by step:

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up PostgreSQL Database
```bash
# Create the database
sudo -u postgres psql -c "CREATE DATABASE pawsco_dev OWNER addiction_user;"

# Initialize the schema
sudo -u postgres psql pawsco_dev < db/schema.sql

# Grant permissions to the user
sudo -u postgres psql pawsco_dev -c "GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO addiction_user; GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO addiction_user;"

# Seed initial services
sudo -u postgres psql pawsco_dev << 'EOF'
INSERT INTO services (name, description, base_price, duration_minutes) VALUES 
('Dog Walking', 'Professional dog walking service for your furry friend', 25.00, 30),
('Pet Sitting', 'In-home pet sitting and care while you are away', 40.00, 60),
('Pet Grooming', 'Complete grooming service including bath, trim, and nail care', 50.00, 90),
('Veterinary Visit', 'Companion service for veterinary appointments', 35.00, 120),
('Training Session', 'One-on-one training session for behavior and obedience', 60.00, 60),
('Pet Photography', 'Professional photo session for your beloved pet', 75.00, 45);
EOF
```

### 3. Create Admin User
```bash
# Create admin user
sudo -u postgres psql pawsco_dev -c "INSERT INTO users (email, password_hash, first_name, last_name, phone, role, created_at, updated_at) VALUES ('admin@pawsco.com', '\$2b\$10\$/IXgi0RfOtHcfPStp2DPMeALXQxwQoa3y/UE65YuvwhtauYmchIHC', 'Admin', 'User', '555-0000', 'admin', NOW(), NOW());"
```

**Admin Credentials:**
- Email: `admin@pawsco.com`
- Password: `password123`

### 4. Configure Environment
Create a `.env` file in the root directory with:
```bash
DB_USER=addiction_user
DB_PASS=password_123
DB_NAME=pawsco_dev
DB_HOST=127.0.0.1
DB_PORT=5432
NODE_ENV=development
PORT=3001
SESSION_SECRET=your_secret_key_here
```

### 5. Start the Server
```bash
npm start
```

---

## 🌐 Accessing the Application

Once the server is running, visit:

- **Main Site:** http://localhost:3001
- **Sign Up:** http://localhost:3001/signUp.html
- **Sign In:** http://localhost:3001/signIn.html
- **Admin Login:** http://localhost:3001/admin/login

---

## Useful Commands

| Command | Purpose |
|---------|---------|
| `npm run setup` | Complete automated setup (creates DB, seeds data, installs deps) |
| `npm run db:setup` | Database setup only (creates DB, seeds data) |
| `npm start` | Start the server on http://localhost:3001 |
| `npm run db:logs` | View database logs |
| `npm run db:shell` | Access PostgreSQL shell |
| `npm run db:health` | Check database health |

---

## Troubleshooting

### Port Already in Use
```bash
# Find what's using port 3001
lsof -i :3001

# Kill the process
kill -9 <PID>
```

### Database Connection Issues
If you see "permission denied" or "database does not exist" errors:

```bash
# Create the database (if it doesn't exist)
sudo -u postgres psql -c "CREATE DATABASE pawsco_dev OWNER addiction_user;"

# Initialize the schema
sudo -u postgres psql pawsco_dev < db/schema.sql

# Grant permissions
sudo -u postgres psql pawsco_dev -c "GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO addiction_user;"
```

### Check Database Health
```bash
curl http://localhost:3001/health/db
```

---

## Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `NODE_ENV` | `development` | Environment mode |
| `DB_HOST` | `127.0.0.1` | Database host |
| `DB_PORT` | `5432` | Database port |
| `DB_USER` | `addiction_user` | Database user |
| `DB_PASS` | `password_123` | Database password |
| `DB_NAME` | `pawsco_dev` | Database name |
| `PORT` | `3001` | App server port |
| `SESSION_SECRET` | required | Session encryption key |

---

## Features Implemented

✅ **Authentication**
- User signup with validation
- User signin with sessions
- Password reset with email verification

✅ **Database**
- PostgreSQL with proper user permissions
- Complete schema with users, pets, bookings, services
- Emergency contacts and health records

✅ **Pages**
- Home page
- Services, Pricing, FAQ
- Account management
- Appointment booking
- Payment processing
- Admin dashboard

---

Happy coding! 🐾