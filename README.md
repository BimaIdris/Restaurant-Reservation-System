# Restaurant Table Reservation System API

A robust REST API for managing restaurant table reservations built with Node.js, TypeScript, Express, PostgreSQL, and Redis.

## Features

### Core Features
- **Restaurant Management**: Create and manage restaurants with operating hours
- **Table Management**: Add tables with specific capacities to restaurants
- **Reservation System**: Create, modify, and cancel reservations
- **Availability Checking**: Real-time table availability with Redis caching
- **Business Logic Enforcement**: Operating hours, capacity constraints, overlap prevention
- **Time Slot Discovery**: Find available time slots for party sizes

### Bonus Features Implemented
- TypeScript for type safety
- Redis caching for availability checks
- Reservation status management (pending, confirmed, completed, cancelled)
- Reservation modification and cancellation endpoints
- Mock confirmation system (console logging)
- Seating optimization (smallest suitable table selection)
- Docker and docker-compose support
- Comprehensive test suite with Jest
- Input validation with express-validator
- Proper error handling and logging

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Cache**: Redis
- **Testing**: Jest + Supertest
- **Validation**: express-validator
- **Containerization**: Docker

## Setup Instructions

### Prerequisites
- Node.js 18 or higher
- PostgreSQL 12 or higher
- Redis 6 or higher
- npm or yarn

### Option 1: Local Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd Assessment
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your database and Redis credentials:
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

4. **Create database**
```bash
psql -U postgres
CREATE DATABASE restaurant_reservation;
\q
```

5. **Run migrations**
```bash
npm run migrate
```

6. **Start the server**
```bash
# Development mode with hot reload
npm run dev

# Production mode
npm run build
npm start
```

### Option 2: Docker Setup

1. **Build and run with Docker Compose**
```bash
docker-compose up --build
```

This will start:
- PostgreSQL on port 5432
- Redis on port 6379
- API server on port 3000

The migrations will run automatically.

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### Restaurant Endpoints

**Create Restaurant**
```http
POST /api/restaurants
Content-Type: application/json

{
  "name": "The Great Restaurant",
  "opening_time": "10:00",
  "closing_time": "22:00",
  "total_tables": 15
}
```

Response:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "The Great Restaurant",
    "opening_time": "10:00:00",
    "closing_time": "22:00:00",
    "total_tables": 15,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Restaurant created successfully"
}
```

**Get Restaurant Details**
```http
GET /api/restaurants/:id
GET /api/restaurants/:id?date=2024-01-15&time=19:00
```

**Get All Restaurants**
```http
GET /api/restaurants
```

#### Table Endpoints

**Create Table**
```http
POST /api/tables
Content-Type: application/json

{
  "restaurant_id": 1,
  "table_number": 1,
  "capacity": 4
}
```

**Get Tables by Restaurant**
```http
GET /api/tables/restaurant/:restaurantId
```

**Delete Table**
```http
DELETE /api/tables/:id
```

#### Reservation Endpoints

**Create Reservation**
```http
POST /api/reservations
Content-Type: application/json

{
  "restaurant_id": 1,
  "customer_name": "John Doe",
  "customer_phone": "+1234567890",
  "party_size": 4,
  "reservation_date": "2024-01-15",
  "start_time": "19:00",
  "duration_minutes": 120
}
```

Response:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "restaurant_id": 1,
    "table_id": 1,
    "customer_name": "John Doe",
    "customer_phone": "+1234567890",
    "party_size": 4,
    "reservation_date": "2024-01-15",
    "start_time": "19:00:00",
    "end_time": "21:00:00",
    "duration_minutes": 120,
    "status": "pending",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Reservation created successfully"
}
```

**Check Availability**
```http
POST /api/reservations/check-availability
Content-Type: application/json

{
  "restaurant_id": 1,
  "party_size": 4,
  "reservation_date": "2024-01-15",
  "start_time": "19:00",
  "duration_minutes": 120
}
```

**Get Reservations by Date**
```http
GET /api/reservations/restaurant/:restaurantId/date/:date
```

**Get Available Time Slots**
```http
GET /api/reservations/restaurant/:restaurantId/available-slots?party_size=4&date=2024-01-15
```

**Update Reservation Status**
```http
PATCH /api/reservations/:id/status
Content-Type: application/json

{
  "status": "confirmed"
}
```

**Cancel Reservation**
```http
PATCH /api/reservations/:id/cancel
```

**Modify Reservation**
```http
PUT /api/reservations/:id
Content-Type: application/json

{
  "party_size": 6,
  "start_time": "20:00"
}
```

## Testing

Run the test suite:
```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm run test:watch
```

The test suite includes:
- Restaurant creation and retrieval tests
- Table management tests
- Reservation creation and overlap prevention
- Availability checking tests
- Edge case handling

## Design Decisions and Assumptions

### Database Schema
- **Restaurants**: Store basic info and operating hours
- **Tables**: Linked to restaurants, unique table numbers per restaurant
- **Reservations**: Track all booking details with status field
- Proper foreign key constraints with CASCADE delete
- Indexes on frequently queried fields for performance

### Business Logic
1. **Time Slot Calculation**: 30-minute increments for availability checking
2. **Table Assignment**: Automatically assigns smallest suitable table (optimization)
3. **Overlap Prevention**: SQL-level checking for double bookings
4. **Operating Hours**: Strict enforcement of restaurant hours
5. **Capacity Matching**: Tables must meet or exceed party size

### Caching Strategy
- Redis caches availability checks for 60 seconds
- Cache invalidation on reservation create/update/cancel
- Graceful degradation if Redis unavailable

### Error Handling
- Custom AppError class for operational errors
- Centralized error handler middleware
- Validation errors with detailed messages
- Database errors handled gracefully

### API Design
- RESTful principles with proper HTTP methods
- Consistent JSON response format
- Proper HTTP status codes
- Input validation on all endpoints

## Known Limitations

1. **No Authentication/Authorization**: Currently no user authentication or role-based access
2. **Single Restaurant Timezone**: No timezone handling for multi-location restaurants
3. **Limited Waitlist**: Waitlist functionality not implemented (bonus feature)
4. **No Email/SMS Integration**: Confirmation is console-logged only
5. **Basic Peak Hours**: Peak hour duration limiting not implemented
6. **No Reservation History**: No audit trail for reservation changes
7. **Table Combination**: Cannot combine tables for larger parties
8. **Concurrent Booking Race Conditions**: Potential edge case with simultaneous bookings (could add database locks)

## What I Would Improve With More Time

### Performance
- Implement connection pooling optimization
- Add database query result caching for static data
- Implement pagination for list endpoints
- Add database indexes for complex queries

### Features
- Full waitlist management system
- Email/SMS integration with SendGrid/Twilio
- Push notification support
- Table combination logic for large parties
- Recurring reservations
- Customer profiles and booking history
- Restaurant staff dashboard
- Real-time updates with WebSockets
- Payment integration for deposits
- Dynamic pricing during peak hours

### Security
- JWT-based authentication
- Role-based access control (admin, staff, customer)
- Rate limiting and DDoS protection
- Input sanitization against injection attacks
- HTTPS enforcement
- API key management

### Operations
- Comprehensive logging with Winston
- Monitoring and alerting with Prometheus/Grafana
- CI/CD pipeline setup
- Database backup and recovery procedures
- Load testing and performance benchmarks
- API versioning strategy
- GraphQL API alternative

### Code Quality
- More comprehensive test coverage (edge cases)
- Integration tests with test database
- E2E tests with Cypress
- API documentation with Swagger/OpenAPI
- Code coverage requirements (>80%)
- Linting and formatting automation
- Pre-commit hooks

## Scaling for Multiple Restaurants

### Architecture Approach

1. **Multi-Tenancy Strategy**
   - Partition data by restaurant_id
   - Implement row-level security in PostgreSQL
   - Separate schemas per restaurant for large clients

2. **Database Scaling**
   - Read replicas for query distribution
   - Sharding by geographic region or restaurant group
   - Connection pooling with PgBouncer
   - Implement CQRS for read-heavy operations

3. **Caching Layer**
   - Redis Cluster for high availability
   - Cache per-restaurant availability data
   - Implement cache warming for popular restaurants
   - CDN for static content

4. **API Gateway**
   - Implement API Gateway (Kong, AWS API Gateway)
   - Rate limiting per restaurant
   - Request routing based on region
   - Load balancing across API instances

5. **Microservices Architecture**
   - Separate services: Auth, Restaurant, Reservation, Notification
   - Event-driven architecture with message queues (RabbitMQ, Kafka)
   - Service mesh for inter-service communication
   - Independent scaling per service

6. **Geographic Distribution**
   - Deploy in multiple regions
   - Use CDN for static assets
   - Database replication across regions
   - Route users to nearest data center

7. **Monitoring and Observability**
   - Centralized logging (ELK stack)
   - Distributed tracing (Jaeger, Zipkin)
   - Metrics collection (Prometheus)
   - Alerting and incident management

## Project Structure

```
Assessment/
├── src/
│   ├── __tests__/          # Test files
│   ├── controllers/         # Route controllers
│   ├── database/           # Database config and migrations
│   ├── middleware/         # Express middleware
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   ├── types/              # TypeScript types
│   ├── utils/              # Utility functions
│   ├── app.ts              # Express app setup
│   └── server.ts           # Server entry point
├── dist/                   # Compiled JavaScript
├── coverage/               # Test coverage reports
├── docker-compose.yml      # Docker services
├── Dockerfile              # Container definition
├── jest.config.js          # Jest configuration
├── tsconfig.json           # TypeScript configuration
├── package.json            # Dependencies
└── README.md              # Documentation
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT

## Contact

For questions or feedback, please open an issue in the repository.
