# START HERE - Restaurant Reservation System

Welcome! This is a complete REST API for a restaurant table reservation system.

## What This Is

A production-ready Node.js/TypeScript REST API that handles:
- Restaurant and table management
- Reservation booking and management
- Availability checking with Redis caching
- Overlap prevention and validation
- Time slot discovery

## Quick Start (Choose One)

### Option 1: Docker (Easiest - Recommended)
```bash
docker-compose up --build
```
API available at: http://localhost:3000

### Option 2: Manual Setup
```bash
npm install
npm run migrate
npm run dev
```

For detailed setup instructions, see [SETUP.md](SETUP.md)

## Project Status

✅ **ALL REQUIREMENTS COMPLETED**

### Core Features ✅
- ✅ Restaurant & Table Management
- ✅ Reservation System (create, check, list)
- ✅ Business Logic (hours, capacity, time slots)

### Technical Requirements ✅
- ✅ Node.js + Express + TypeScript
- ✅ PostgreSQL database
- ✅ Error handling & validation
- ✅ Test suite (Jest + Supertest)
- ✅ Comprehensive README

### Bonus Features ✅
- ✅ TypeScript implementation
- ✅ Redis caching
- ✅ Reservation status management
- ✅ Cancel/modify reservations
- ✅ Mock confirmations
- ✅ Seating optimization
- ✅ Dockerization

## File Overview

```
📦 Assessment/
├── 📖 Documentation (Start Here!)
│   ├── START_HERE.md           ← You are here
│   ├── README.md               ← Full documentation
│   ├── SETUP.md                ← Setup instructions
│   ├── API_EXAMPLES.md         ← API usage examples
│   ├── PROJECT_OVERVIEW.md     ← Project structure
│   └── IMPLEMENTATION_SUMMARY.md ← Technical details
│
├── 🐳 Docker
│   ├── Dockerfile
│   └── docker-compose.yml
│
├── 🗄️ Database
│   ├── src/database/schema.sql
│   ├── src/database/migrate.ts
│   └── test-data.sql
│
├── 💻 Source Code
│   ├── src/
│   │   ├── controllers/         (3 files)
│   │   ├── services/           (3 files)
│   │   ├── routes/             (3 files)
│   │   ├── middleware/         (2 files)
│   │   ├── types/              (1 file)
│   │   └── utils/              (1 file)
│   │
│   └── __tests__/              (3 test files)
│
└── ⚙️ Configuration
    ├── package.json
    ├── tsconfig.json
    ├── jest.config.js
    └── .env
```

## Testing the API

### Method 1: Quick Test Scripts
```bash
# Linux/Mac
chmod +x quick-test.sh
./quick-test.sh

# Windows
quick-test.bat
```

### Method 2: Manual Testing
See [API_EXAMPLES.md](API_EXAMPLES.md) for curl commands

### Method 3: Automated Tests
```bash
npm test
```

## Example Usage

```bash
# 1. Create a restaurant
curl -X POST http://localhost:3000/api/restaurants \
  -H "Content-Type: application/json" \
  -d '{"name":"My Restaurant","opening_time":"10:00","closing_time":"22:00","total_tables":10}'

# 2. Add a table
curl -X POST http://localhost:3000/api/tables \
  -H "Content-Type: application/json" \
  -d '{"restaurant_id":1,"table_number":1,"capacity":4}'

# 3. Create a reservation
curl -X POST http://localhost:3000/api/reservations \
  -H "Content-Type: application/json" \
  -d '{"restaurant_id":1,"customer_name":"John Doe","customer_phone":"+1234567890","party_size":4,"reservation_date":"2024-12-31","start_time":"19:00","duration_minutes":120}'
```

## Documentation Guide

1. **[SETUP.md](SETUP.md)** - Start here if you need to set up the project
2. **[README.md](README.md)** - Complete documentation with API reference
3. **[API_EXAMPLES.md](API_EXAMPLES.md)** - Real curl examples you can run
4. **[PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)** - High-level project structure
5. **[IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)** - Technical implementation details

## API Endpoints (13 total)

### Restaurants
- `POST /api/restaurants` - Create restaurant
- `GET /api/restaurants` - List all
- `GET /api/restaurants/:id` - Get details

### Tables
- `POST /api/tables` - Create table
- `GET /api/tables/restaurant/:restaurantId` - List tables
- `DELETE /api/tables/:id` - Delete table

### Reservations
- `POST /api/reservations` - Create reservation
- `POST /api/reservations/check-availability` - Check availability
- `GET /api/reservations/restaurant/:restaurantId/date/:date` - List by date
- `GET /api/reservations/restaurant/:restaurantId/available-slots` - Get time slots
- `PATCH /api/reservations/:id/status` - Update status
- `PATCH /api/reservations/:id/cancel` - Cancel
- `PUT /api/reservations/:id` - Modify

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 18+ |
| Language | TypeScript 5+ |
| Framework | Express.js |
| Database | PostgreSQL 15 |
| Cache | Redis 7 |
| Testing | Jest + Supertest |
| Container | Docker |

## Key Features

1. **Smart Table Assignment**: Automatically selects smallest suitable table
2. **Overlap Prevention**: SQL-based conflict detection
3. **Redis Caching**: 60-second cache on availability checks
4. **Operating Hours**: Strict enforcement of restaurant hours
5. **Comprehensive Validation**: Input validation on all endpoints
6. **Status Management**: Pending → Confirmed → Completed/Cancelled
7. **Time Slot Discovery**: Find available times for party size

## Sample Scenarios Handled

✅ Restaurant opens 10 AM - 10 PM
✅ Reservation at 7 PM for 2 hours
✅ Overlap prevention (8 PM booking fails if 7 PM exists)
✅ Capacity validation (party of 6 can't book table for 4)

## Scripts

```bash
npm install         # Install dependencies
npm run dev         # Development mode (hot reload)
npm run build       # Build for production
npm start           # Run production server
npm test            # Run test suite
npm run migrate     # Run database migrations
```

## Prerequisites

- Node.js 18 or higher
- PostgreSQL 12 or higher
- Redis 6 or higher (optional, app works without it)
- npm or yarn

## Environment Configuration

Create `.env` file (or use existing):
```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=restaurant_reservation
DB_USER=postgres
DB_PASSWORD=postgres
REDIS_HOST=localhost
REDIS_PORT=6379
```

## Health Check

After starting the server:
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{"success":true,"status":"healthy"}
```

## Troubleshooting

### "Database connection failed"
- Ensure PostgreSQL is running
- Check credentials in `.env`
- Create database: `CREATE DATABASE restaurant_reservation;`

### "Port 3000 already in use"
- Change PORT in `.env`
- Or kill process using port 3000

### "Redis connection failed"
- App will work without Redis (caching disabled)
- To enable: Start Redis service

See [SETUP.md](SETUP.md) for detailed troubleshooting.

## What's Included

### Code (13 TypeScript files)
- 3 Controllers (HTTP handlers)
- 3 Services (Business logic)
- 3 Routes (API endpoints)
- 2 Middleware (Error handling, validation)
- 1 Types file (TypeScript definitions)
- 1 Cache utility (Redis integration)

### Tests (3 test files)
- Restaurant tests
- Table tests
- Reservation tests

### Documentation (6 files)
- Complete setup guide
- API reference
- Usage examples
- Technical details

### Configuration (7 files)
- TypeScript, Jest, Docker configs
- Environment templates
- Package dependencies

## Next Steps

1. **Quick Start**: Run `docker-compose up --build`
2. **Test API**: Run `./quick-test.sh` or see [API_EXAMPLES.md](API_EXAMPLES.md)
3. **Read Docs**: Check [README.md](README.md) for complete documentation
4. **Run Tests**: Execute `npm test` to see test coverage

## Project Stats

- **Files**: 31 source files
- **Lines of Code**: ~2,000+ lines
- **Test Coverage**: 3 comprehensive test suites
- **API Endpoints**: 13 RESTful endpoints
- **Database Tables**: 3 (restaurants, tables, reservations)
- **Documentation**: 6 comprehensive guides

## Deployment Ready

✅ Docker configuration
✅ Environment variables
✅ Health check endpoint
✅ Error handling
✅ Input validation
✅ Database migrations
✅ Test suite
✅ Production build

## Support

- Questions? See [README.md](README.md)
- Setup issues? See [SETUP.md](SETUP.md)
- API usage? See [API_EXAMPLES.md](API_EXAMPLES.md)
- Technical details? See [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)

## License

MIT

---

**Ready to start?**

1. `docker-compose up --build` (easiest)
2. Visit http://localhost:3000
3. Check [API_EXAMPLES.md](API_EXAMPLES.md) for usage

**Happy coding! 🚀**
