# API Testing Examples

Use these examples to test the API with curl or your favorite API client (Postman, Insomnia, etc.).

## 1. Create a Restaurant

```bash
curl -X POST http://localhost:3000/api/restaurants \
  -H "Content-Type: application/json" \
  -d '{
    "name": "The Great Restaurant",
    "opening_time": "10:00",
    "closing_time": "22:00",
    "total_tables": 15
  }'
```

## 2. Create Tables

```bash
# Table 1 (capacity 2)
curl -X POST http://localhost:3000/api/tables \
  -H "Content-Type: application/json" \
  -d '{
    "restaurant_id": 1,
    "table_number": 1,
    "capacity": 2
  }'

# Table 2 (capacity 4)
curl -X POST http://localhost:3000/api/tables \
  -H "Content-Type: application/json" \
  -d '{
    "restaurant_id": 1,
    "table_number": 2,
    "capacity": 4
  }'

# Table 3 (capacity 6)
curl -X POST http://localhost:3000/api/tables \
  -H "Content-Type: application/json" \
  -d '{
    "restaurant_id": 1,
    "table_number": 3,
    "capacity": 6
  }'
```

## 3. Get Restaurant Details

```bash
# Basic info
curl http://localhost:3000/api/restaurants/1

# With availability at specific time
curl "http://localhost:3000/api/restaurants/1?date=2024-01-15&time=19:00"
```

## 4. Create a Reservation

```bash
curl -X POST http://localhost:3000/api/reservations \
  -H "Content-Type: application/json" \
  -d '{
    "restaurant_id": 1,
    "customer_name": "John Doe",
    "customer_phone": "+1234567890",
    "party_size": 4,
    "reservation_date": "2024-01-15",
    "start_time": "19:00",
    "duration_minutes": 120
  }'
```

## 5. Check Availability

```bash
curl -X POST http://localhost:3000/api/reservations/check-availability \
  -H "Content-Type: application/json" \
  -d '{
    "restaurant_id": 1,
    "party_size": 4,
    "reservation_date": "2024-01-15",
    "start_time": "19:00",
    "duration_minutes": 120
  }'
```

## 6. Test Overlap Prevention (Should Fail)

```bash
# Try to book same time slot
curl -X POST http://localhost:3000/api/reservations \
  -H "Content-Type: application/json" \
  -d '{
    "restaurant_id": 1,
    "customer_name": "Jane Smith",
    "customer_phone": "+1987654321",
    "party_size": 4,
    "reservation_date": "2024-01-15",
    "start_time": "20:00",
    "duration_minutes": 120
  }'
```

## 7. Get Available Time Slots

```bash
curl "http://localhost:3000/api/reservations/restaurant/1/available-slots?party_size=4&date=2024-01-15"
```

## 8. Get All Reservations for a Date

```bash
curl http://localhost:3000/api/reservations/restaurant/1/date/2024-01-15
```

## 9. Update Reservation Status

```bash
curl -X PATCH http://localhost:3000/api/reservations/1/status \
  -H "Content-Type: application/json" \
  -d '{
    "status": "confirmed"
  }'
```

## 10. Cancel Reservation

```bash
curl -X PATCH http://localhost:3000/api/reservations/1/cancel
```

## 11. Modify Reservation

```bash
curl -X PUT http://localhost:3000/api/reservations/1 \
  -H "Content-Type: application/json" \
  -d '{
    "party_size": 6,
    "start_time": "20:00"
  }'
```

## Test Scenarios

### Scenario 1: Operating Hours Validation (Should Fail)

```bash
# Try to book before opening time
curl -X POST http://localhost:3000/api/reservations \
  -H "Content-Type: application/json" \
  -d '{
    "restaurant_id": 1,
    "customer_name": "Early Bird",
    "customer_phone": "+1111111111",
    "party_size": 2,
    "reservation_date": "2024-01-15",
    "start_time": "09:00",
    "duration_minutes": 90
  }'
```

### Scenario 2: Capacity Validation

```bash
# Create small table
curl -X POST http://localhost:3000/api/tables \
  -H "Content-Type: application/json" \
  -d '{
    "restaurant_id": 1,
    "table_number": 10,
    "capacity": 2
  }'

# Try to book party of 6 (should get table with capacity >= 6)
curl -X POST http://localhost:3000/api/reservations \
  -H "Content-Type: application/json" \
  -d '{
    "restaurant_id": 1,
    "customer_name": "Big Party",
    "customer_phone": "+2222222222",
    "party_size": 6,
    "reservation_date": "2024-01-16",
    "start_time": "18:00",
    "duration_minutes": 120
  }'
```

### Scenario 3: Full Day Booking

```bash
# Get all available slots for a specific date
curl "http://localhost:3000/api/reservations/restaurant/1/available-slots?party_size=2&date=2024-01-20"
```

## Health Check

```bash
curl http://localhost:3000/health
```

## Get All Restaurants

```bash
curl http://localhost:3000/api/restaurants
```

## Notes

- Replace `1` with actual IDs returned from create operations
- Use future dates for reservations (e.g., tomorrow's date)
- Adjust the date format as needed (YYYY-MM-DD)
- Check console logs for mock confirmation messages
