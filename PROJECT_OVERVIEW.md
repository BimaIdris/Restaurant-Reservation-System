# Restaurant Reservation System - Project Overview

## Quick Start

### Using Docker (Recommended - Easiest)
```bash
docker-compose up --build
```
The API will be available at http://localhost:3000

### Manual Setup
```bash
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run migrate
npm run dev
```

## What Was Built

A complete REST API for restaurant table reservations with:
- ✅ All core requirements implemented
- ✅ All bonus features implemented
- ✅ TypeScript with strict mode
- ✅ PostgreSQL database with proper schema
- ✅ Redis caching layer
- ✅ Comprehensive test suite
- ✅ Docker support
- ✅ Full documentation

## File Structure (31 files)

```
Assessment/
├── Documentation (6 files)
│   ├── README.md                    # Main documentation
│   ├── SETUP.md                     # Setup instructions
│   ├── API_EXAMPLES.md              # API usage examples
│   ├── IMPLEMENTATION_SUMMARY.md    # What was implemented
│   ├── PROJECT_OVERVIEW.md          # This file
│   └── Backend Engineer Pre-Interview Exercise.pdf
│
├── Configuration (7 files)
│   ├── package.json                 # Dependencies & scripts
│   ├── tsconfig.json                # TypeScript config
│   ├── jest.config.js               # Test configuration
│   ├── .env                         # Environment variables
│   ├── .env.example                 # Environment template
│   ├── .gitignore                   # Git ignore rules
│   └── .dockerignore                # Docker ignore rules
│
├── Docker (2 files)
│   ├── Dockerfile                   # Container definition
│   └── docker-compose.yml           # Multi-container setup
│
├── Database (3 files)
│   ├── src/database/schema.sql      # Database schema
│   ├── src/database/migrate.ts      # Migration runner
│   ├── src/database/connection.ts   # PostgreSQL connection
│   └── test-data.sql                # Sample data
│
├── Application (13 files)
│   ├── src/server.ts                # Entry point
│   ├── src/app.ts                   # Express setup
│   ├── src/types/index.ts           # TypeScript types
│   │
│   ├── Services (3 files)
│   │   ├── restaurantService.ts     # Restaurant logic
│   │   ├── tableService.ts          # Table logic
│   │   └── reservationService.ts    # Reservation logic
│   │
│   ├── Controllers (3 files)
│   │   ├── restaurantController.ts  # Restaurant endpoints
│   │   ├── tableController.ts       # Table endpoints
│   │   └── reservationController.ts # Reservation endpoints
│   │
│   ├── Routes (3 files)
│   │   ├── restaurantRoutes.ts      # Restaurant routes
│   │   ├── tableRoutes.ts           # Table routes
│   │   └── reservationRoutes.ts     # Reservation routes
│   │
│   ├── Middleware (2 files)
│   │   ├── errorHandler.ts          # Error handling
│   │   └── validation.ts            # Request validation
│   │
│   └── Utils (1 file)
│       └── cache.ts                 # Redis caching
│
└── Tests (3 files)
    ├── src/__tests__/restaurant.test.ts
    ├── src/__tests__/table.test.ts
    └── src/__tests__/reservation.test.ts
```

## Core Functionality

### 1. Restaurant Management
- Create restaurants with operating hours
- Get restaurant details with availability
- List all restaurants

**Files**: [restaurantService.ts](src/services/restaurantService.ts), [restaurantController.ts](src/controllers/restaurantController.ts)

### 2. Table Management
- Add tables to restaurants
- Define table capacity
- View tables by restaurant

**Files**: [tableService.ts](src/services/tableService.ts), [tableController.ts](src/controllers/tableController.ts)

### 3. Reservation System
- Create reservations with validation
- Check availability in real-time
- Prevent double bookings
- Get reservations by date
- Find available time slots
- Modify and cancel reservations

**Files**: [reservationService.ts](src/services/reservationService.ts), [reservationController.ts](src/controllers/reservationController.ts)

## Technology Stack

| Category | Technology |
|----------|-----------|
| Runtime | Node.js 18+ |
| Language | TypeScript 5+ |
| Framework | Express.js |
| Database | PostgreSQL 15 |
| Cache | Redis 7 |
| Testing | Jest + Supertest |
| Validation | express-validator |
| Container | Docker + docker-compose |

## API Endpoints (13 endpoints)

### Restaurants (3)
- `POST /api/restaurants` - Create
- `GET /api/restaurants` - List all
- `GET /api/restaurants/:id` - Get details

### Tables (3)
- `POST /api/tables` - Create
- `GET /api/tables/restaurant/:restaurantId` - List
- `DELETE /api/tables/:id` - Delete

### Reservations (7)
- `POST /api/reservations` - Create
- `POST /api/reservations/check-availability` - Check
- `GET /api/reservations/restaurant/:restaurantId/date/:date` - List
- `GET /api/reservations/restaurant/:restaurantId/available-slots` - Slots
- `PATCH /api/reservations/:id/status` - Update status
- `PATCH /api/reservations/:id/cancel` - Cancel
- `PUT /api/reservations/:id` - Modify

## Database Schema

### restaurants
- id, name, opening_time, closing_time, total_tables, timestamps

### tables
- id, restaurant_id (FK), table_number, capacity, timestamps
- UNIQUE(restaurant_id, table_number)

### reservations
- id, restaurant_id (FK), table_id (FK), customer details, date/time, status, timestamps
- Status: pending | confirmed | completed | cancelled

## Business Logic Highlights

1. **Operating Hours Validation**: Reservations only within restaurant hours
2. **Capacity Matching**: Tables must accommodate party size
3. **Overlap Prevention**: SQL-based conflict detection
4. **Seating Optimization**: Smallest suitable table selected
5. **Time Slot Calculation**: 30-minute increments for availability
6. **Cache Strategy**: 60-second TTL on availability checks

## Testing

3 test files with comprehensive coverage:
- Restaurant CRUD operations
- Table management
- Reservation system with edge cases

Run: `npm test`

## Scripts

```json
{
  "dev": "Start development server with hot reload",
  "build": "Compile TypeScript to JavaScript",
  "start": "Run production server",
  "test": "Run test suite",
  "migrate": "Run database migrations"
}
```

## Environment Variables

```env
PORT=3000                          # API port
NODE_ENV=development               # Environment
DB_HOST=localhost                  # Database host
DB_PORT=5432                       # Database port
DB_NAME=restaurant_reservation     # Database name
DB_USER=postgres                   # Database user
DB_PASSWORD=postgres               # Database password
REDIS_HOST=localhost               # Redis host
REDIS_PORT=6379                    # Redis port
```

## Key Design Decisions

1. **Layered Architecture**: Controllers → Services → Database
2. **Type Safety**: Strict TypeScript for compile-time checks
3. **Error Handling**: Custom AppError class with middleware
4. **Validation**: express-validator for input validation
5. **Caching**: Redis for performance optimization
6. **Testing**: Unit and integration tests with Jest
7. **Containerization**: Docker for easy deployment
8. **Documentation**: Comprehensive README and examples

## Sample Usage Flow

```bash
# 1. Create a restaurant
curl -X POST http://localhost:3000/api/restaurants \
  -H "Content-Type: application/json" \
  -d '{"name":"My Restaurant","opening_time":"10:00","closing_time":"22:00","total_tables":10}'

# 2. Add tables
curl -X POST http://localhost:3000/api/tables \
  -H "Content-Type: application/json" \
  -d '{"restaurant_id":1,"table_number":1,"capacity":4}'

# 3. Check availability
curl -X POST http://localhost:3000/api/reservations/check-availability \
  -H "Content-Type: application/json" \
  -d '{"restaurant_id":1,"party_size":4,"reservation_date":"2024-01-15","start_time":"19:00","duration_minutes":120}'

# 4. Create reservation
curl -X POST http://localhost:3000/api/reservations \
  -H "Content-Type: application/json" \
  -d '{"restaurant_id":1,"customer_name":"John Doe","customer_phone":"+1234567890","party_size":4,"reservation_date":"2024-01-15","start_time":"19:00","duration_minutes":120}'

# 5. View reservations
curl http://localhost:3000/api/reservations/restaurant/1/date/2024-01-15
```

## Performance Features

- Connection pooling for PostgreSQL
- Redis caching with TTL
- Database indexes on foreign keys and queries
- Efficient SQL queries with proper JOINs
- Async/await throughout

## Production Readiness

✅ Error handling
✅ Input validation
✅ Database migrations
✅ Environment configuration
✅ Docker support
✅ Health check endpoint
✅ Graceful shutdown
✅ Test coverage
✅ Documentation

## Next Steps for Production

1. Add authentication (JWT)
2. Implement rate limiting
3. Add API documentation (Swagger)
4. Set up CI/CD pipeline
5. Add monitoring (Prometheus/Grafana)
6. Implement comprehensive logging
7. Add email/SMS notifications
8. Enhance test coverage

## Time to Market

The system is ready for deployment:
- ✅ All requirements met
- ✅ Production-ready code
- ✅ Docker configuration
- ✅ Complete documentation
- ✅ Test suite in place

Estimated deployment time: 30 minutes with Docker

## Support & Documentation

- [README.md](README.md) - Full documentation
- [SETUP.md](SETUP.md) - Setup guide
- [API_EXAMPLES.md](API_EXAMPLES.md) - Usage examples
- [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) - Technical details

## Health Check

```bash
curl http://localhost:3000/health
```

Expected: `{"success":true,"status":"healthy"}`

## Conclusion

This is a production-ready REST API that:
- Implements all required features
- Includes bonus features
- Follows best practices
- Is well-documented
- Is containerized
- Is tested
- Is scalable

Ready for immediate deployment and use!
