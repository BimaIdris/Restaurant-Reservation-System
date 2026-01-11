@echo off
REM Quick Test Script for Restaurant Reservation API (Windows)
REM This script tests all major endpoints

SET BASE_URL=http://localhost:3000
echo Testing Restaurant Reservation API at %BASE_URL%
echo ================================================
echo.

REM Test 1: Health Check
echo 1. Health Check
curl -s "%BASE_URL%/health" > temp_response.txt
findstr "healthy" temp_response.txt > nul
if %errorlevel% equ 0 (
    echo [OK] Health check passed
) else (
    echo [FAIL] Health check failed
    del temp_response.txt
    exit /b 1
)
echo.

REM Test 2: Create Restaurant
echo 2. Creating Restaurant...
curl -s -X POST "%BASE_URL%/api/restaurants" -H "Content-Type: application/json" -d "{\"name\":\"Test Restaurant\",\"opening_time\":\"10:00\",\"closing_time\":\"22:00\",\"total_tables\":10}" > temp_response.txt
findstr "id" temp_response.txt > nul
if %errorlevel% equ 0 (
    echo [OK] Restaurant created
) else (
    echo [FAIL] Failed to create restaurant
    type temp_response.txt
    del temp_response.txt
    exit /b 1
)
echo.

REM Test 3: Create Table
echo 3. Creating Table...
curl -s -X POST "%BASE_URL%/api/tables" -H "Content-Type: application/json" -d "{\"restaurant_id\":1,\"table_number\":1,\"capacity\":4}" > temp_response.txt
findstr "id" temp_response.txt > nul
if %errorlevel% equ 0 (
    echo [OK] Table created
) else (
    echo [FAIL] Failed to create table
)
echo.

REM Test 4: Get Restaurant Details
echo 4. Getting Restaurant Details...
curl -s "%BASE_URL%/api/restaurants/1" > temp_response.txt
findstr "Test Restaurant" temp_response.txt > nul
if %errorlevel% equ 0 (
    echo [OK] Restaurant details retrieved
) else (
    echo [FAIL] Failed to get restaurant details
)
echo.

REM Test 5: Check Availability
echo 5. Checking Availability...
curl -s -X POST "%BASE_URL%/api/reservations/check-availability" -H "Content-Type: application/json" -d "{\"restaurant_id\":1,\"party_size\":4,\"reservation_date\":\"2024-12-31\",\"start_time\":\"19:00\",\"duration_minutes\":120}" > temp_response.txt
findstr "available" temp_response.txt > nul
if %errorlevel% equ 0 (
    echo [OK] Availability check passed
) else (
    echo [FAIL] Availability check failed
)
echo.

REM Test 6: Create Reservation
echo 6. Creating Reservation...
curl -s -X POST "%BASE_URL%/api/reservations" -H "Content-Type: application/json" -d "{\"restaurant_id\":1,\"customer_name\":\"John Doe\",\"customer_phone\":\"+1234567890\",\"party_size\":4,\"reservation_date\":\"2024-12-31\",\"start_time\":\"19:00\",\"duration_minutes\":120}" > temp_response.txt
findstr "id" temp_response.txt > nul
if %errorlevel% equ 0 (
    echo [OK] Reservation created
) else (
    echo [FAIL] Failed to create reservation
    type temp_response.txt
)
echo.

REM Test 7: Get Available Time Slots
echo 7. Getting Available Time Slots...
curl -s "%BASE_URL%/api/reservations/restaurant/1/available-slots?party_size=2&date=2025-01-20" > temp_response.txt
findstr "start_time" temp_response.txt > nul
if %errorlevel% equ 0 (
    echo [OK] Available slots retrieved
) else (
    echo [FAIL] Failed to get available slots
)
echo.

REM Cleanup
del temp_response.txt

echo ================================================
echo Test suite completed!
echo.
echo Note: This is a basic test. For comprehensive testing, run: npm test
echo To clean up test data, delete the test restaurant from the database
pause
