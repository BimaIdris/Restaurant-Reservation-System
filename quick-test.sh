#!/bin/bash

# Quick Test Script for Restaurant Reservation API
# This script tests all major endpoints

BASE_URL="http://localhost:3000"
echo "Testing Restaurant Reservation API at $BASE_URL"
echo "================================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Test 1: Health Check
echo "1. Health Check"
response=$(curl -s "$BASE_URL/health")
if [[ $response == *"healthy"* ]]; then
    echo -e "${GREEN}✓ Health check passed${NC}"
else
    echo -e "${RED}✗ Health check failed${NC}"
    exit 1
fi
echo ""

# Test 2: Create Restaurant
echo "2. Creating Restaurant..."
restaurant_response=$(curl -s -X POST "$BASE_URL/api/restaurants" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Restaurant",
    "opening_time": "10:00",
    "closing_time": "22:00",
    "total_tables": 10
  }')

restaurant_id=$(echo $restaurant_response | grep -o '"id":[0-9]*' | head -1 | grep -o '[0-9]*')

if [ ! -z "$restaurant_id" ]; then
    echo -e "${GREEN}✓ Restaurant created with ID: $restaurant_id${NC}"
else
    echo -e "${RED}✗ Failed to create restaurant${NC}"
    echo "$restaurant_response"
    exit 1
fi
echo ""

# Test 3: Create Tables
echo "3. Creating Tables..."
for capacity in 2 4 6; do
    table_response=$(curl -s -X POST "$BASE_URL/api/tables" \
      -H "Content-Type: application/json" \
      -d "{
        \"restaurant_id\": $restaurant_id,
        \"table_number\": $capacity,
        \"capacity\": $capacity
      }")

    table_id=$(echo $table_response | grep -o '"id":[0-9]*' | head -1 | grep -o '[0-9]*')
    if [ ! -z "$table_id" ]; then
        echo -e "${GREEN}✓ Table created (capacity: $capacity, ID: $table_id)${NC}"
    else
        echo -e "${RED}✗ Failed to create table${NC}"
    fi
done
echo ""

# Test 4: Get Restaurant Details
echo "4. Getting Restaurant Details..."
restaurant_details=$(curl -s "$BASE_URL/api/restaurants/$restaurant_id")
if [[ $restaurant_details == *"Test Restaurant"* ]]; then
    echo -e "${GREEN}✓ Restaurant details retrieved${NC}"
else
    echo -e "${RED}✗ Failed to get restaurant details${NC}"
fi
echo ""

# Test 5: Get Tables
echo "5. Getting Tables for Restaurant..."
tables=$(curl -s "$BASE_URL/api/tables/restaurant/$restaurant_id")
if [[ $tables == *"table_number"* ]]; then
    echo -e "${GREEN}✓ Tables retrieved${NC}"
else
    echo -e "${RED}✗ Failed to get tables${NC}"
fi
echo ""

# Test 6: Check Availability
echo "6. Checking Availability..."
tomorrow=$(date -d tomorrow +%Y-%m-%d 2>/dev/null || date -v+1d +%Y-%m-%d)
availability=$(curl -s -X POST "$BASE_URL/api/reservations/check-availability" \
  -H "Content-Type: application/json" \
  -d "{
    \"restaurant_id\": $restaurant_id,
    \"party_size\": 4,
    \"reservation_date\": \"$tomorrow\",
    \"start_time\": \"19:00\",
    \"duration_minutes\": 120
  }")

if [[ $availability == *"available"* ]]; then
    echo -e "${GREEN}✓ Availability check passed${NC}"
else
    echo -e "${RED}✗ Availability check failed${NC}"
fi
echo ""

# Test 7: Create Reservation
echo "7. Creating Reservation..."
reservation_response=$(curl -s -X POST "$BASE_URL/api/reservations" \
  -H "Content-Type: application/json" \
  -d "{
    \"restaurant_id\": $restaurant_id,
    \"customer_name\": \"John Doe\",
    \"customer_phone\": \"+1234567890\",
    \"party_size\": 4,
    \"reservation_date\": \"$tomorrow\",
    \"start_time\": \"19:00\",
    \"duration_minutes\": 120
  }")

reservation_id=$(echo $reservation_response | grep -o '"id":[0-9]*' | head -1 | grep -o '[0-9]*')

if [ ! -z "$reservation_id" ]; then
    echo -e "${GREEN}✓ Reservation created with ID: $reservation_id${NC}"
else
    echo -e "${RED}✗ Failed to create reservation${NC}"
    echo "$reservation_response"
fi
echo ""

# Test 8: Test Overlap Prevention
echo "8. Testing Overlap Prevention (should fail)..."
overlap_response=$(curl -s -X POST "$BASE_URL/api/reservations" \
  -H "Content-Type: application/json" \
  -d "{
    \"restaurant_id\": $restaurant_id,
    \"customer_name\": \"Jane Smith\",
    \"customer_phone\": \"+1987654321\",
    \"party_size\": 4,
    \"reservation_date\": \"$tomorrow\",
    \"start_time\": \"20:00\",
    \"duration_minutes\": 120
  }")

if [[ $overlap_response == *"error"* ]] || [[ $overlap_response == *"available"* ]]; then
    echo -e "${GREEN}✓ Overlap prevention working${NC}"
else
    echo -e "${RED}✗ Overlap prevention not working as expected${NC}"
fi
echo ""

# Test 9: Get Available Time Slots
echo "9. Getting Available Time Slots..."
day_after=$(date -d "+2 days" +%Y-%m-%d 2>/dev/null || date -v+2d +%Y-%m-%d)
slots=$(curl -s "$BASE_URL/api/reservations/restaurant/$restaurant_id/available-slots?party_size=2&date=$day_after")
if [[ $slots == *"start_time"* ]]; then
    echo -e "${GREEN}✓ Available slots retrieved${NC}"
else
    echo -e "${RED}✗ Failed to get available slots${NC}"
fi
echo ""

# Test 10: Get Reservations by Date
echo "10. Getting Reservations by Date..."
reservations=$(curl -s "$BASE_URL/api/reservations/restaurant/$restaurant_id/date/$tomorrow")
if [[ $reservations == *"customer_name"* ]] || [[ $reservations == *"[]"* ]]; then
    echo -e "${GREEN}✓ Reservations retrieved${NC}"
else
    echo -e "${RED}✗ Failed to get reservations${NC}"
fi
echo ""

# Test 11: Cancel Reservation
if [ ! -z "$reservation_id" ]; then
    echo "11. Cancelling Reservation..."
    cancel_response=$(curl -s -X PATCH "$BASE_URL/api/reservations/$reservation_id/cancel")
    if [[ $cancel_response == *"cancelled"* ]]; then
        echo -e "${GREEN}✓ Reservation cancelled${NC}"
    else
        echo -e "${RED}✗ Failed to cancel reservation${NC}"
    fi
    echo ""
fi

echo "================================================"
echo -e "${GREEN}Test suite completed!${NC}"
echo ""
echo "To clean up test data, run:"
echo "psql -U postgres -d restaurant_reservation -c \"DELETE FROM restaurants WHERE name = 'Test Restaurant';\""
