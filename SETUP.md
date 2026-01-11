# Quick Setup Guide

## Prerequisites Installation

### Windows

1. **Install Node.js**
   - Download from https://nodejs.org/ (v18 or higher)
   - Run installer and follow instructions

2. **Install PostgreSQL**
   - Download from https://www.postgresql.org/download/windows/
   - During installation, remember the password you set for the 'postgres' user
   - Default port is 5432

3. **Install Redis** (Optional but recommended)
   - Download from https://github.com/microsoftarchive/redis/releases
   - Or use WSL: `wsl --install` then `sudo apt-get install redis-server`
   - Or skip Redis - the app will work without cache

### macOS

```bash
# Install Homebrew if not installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node

# Install PostgreSQL
brew install postgresql@15
brew services start postgresql@15

# Install Redis
brew install redis
brew services start redis
```

### Linux (Ubuntu/Debian)

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql

# Install Redis
sudo apt-get install redis-server
sudo systemctl start redis
```

## Project Setup

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Configure Environment

The `.env` file is already created. Update if needed:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=restaurant_reservation
DB_USER=postgres
DB_PASSWORD=your_password_here

REDIS_HOST=localhost
REDIS_PORT=6379
```

### Step 3: Create Database

**Windows (PowerShell):**
```powershell
psql -U postgres
```

**macOS/Linux:**
```bash
sudo -u postgres psql
```

Then in PostgreSQL prompt:
```sql
CREATE DATABASE restaurant_reservation;
\q
```

### Step 4: Run Migrations

```bash
npm run migrate
```

You should see: "Database migrations completed successfully!"

### Step 5: Start the Server

**Development mode (with hot reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm run build
npm start
```

### Step 6: Verify Setup

Open another terminal and test:

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{"success":true,"status":"healthy"}
```

## Using Docker (Easiest Method)

If you have Docker installed, you can skip all the above:

```bash
# Start everything
docker-compose up --build

# The API will be available at http://localhost:3000
# Database and Redis are automatically configured
```

To stop:
```bash
docker-compose down
```

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm run test:watch
```

## Troubleshooting

### Database Connection Error

**Error:** `ECONNREFUSED` or `Connection refused`

**Solution:**
- Ensure PostgreSQL is running
  - Windows: Check Services app
  - Mac: `brew services list`
  - Linux: `sudo systemctl status postgresql`
- Verify credentials in `.env` file
- Check if database exists: `psql -U postgres -l`

### Port Already in Use

**Error:** `Port 3000 is already in use`

**Solution:**
- Change PORT in `.env` to another port (e.g., 3001)
- Or kill the process using port 3000:
  - Windows: `netstat -ano | findstr :3000` then `taskkill /PID <PID> /F`
  - Mac/Linux: `lsof -ti:3000 | xargs kill`

### Redis Connection Error

**Error:** Redis connection failed

**Solution:**
- The app will work without Redis (caching disabled)
- To enable Redis:
  - Ensure Redis is running
  - Windows: Start Redis service
  - Mac: `brew services start redis`
  - Linux: `sudo systemctl start redis`

### Migration Errors

**Error:** Tables already exist

**Solution:**
- Drop and recreate database:
```sql
DROP DATABASE restaurant_reservation;
CREATE DATABASE restaurant_reservation;
```
- Then run migrations again: `npm run migrate`

### TypeScript Compilation Errors

**Solution:**
```bash
# Clean and rebuild
rm -rf dist node_modules
npm install
npm run build
```

## Next Steps

1. Review the [API_EXAMPLES.md](API_EXAMPLES.md) for API usage examples
2. Read the [README.md](README.md) for detailed documentation
3. Try creating a restaurant and making reservations!

## Quick Test

After setup, run this quick test:

```bash
# Create a restaurant
curl -X POST http://localhost:3000/api/restaurants \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Restaurant","opening_time":"10:00","closing_time":"22:00","total_tables":10}'

# Create a table (use the restaurant ID from above)
curl -X POST http://localhost:3000/api/tables \
  -H "Content-Type: application/json" \
  -d '{"restaurant_id":1,"table_number":1,"capacity":4}'

# Check available slots
curl "http://localhost:3000/api/reservations/restaurant/1/available-slots?party_size=4&date=2024-01-15"
```

If all commands return successful responses, you're all set!
