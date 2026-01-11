-- Sample Test Data for Restaurant Reservation System
-- Run this after migrations to populate database with test data

-- Insert sample restaurants
INSERT INTO restaurants (name, opening_time, closing_time, total_tables) VALUES
('The Great Italian', '11:00', '23:00', 15),
('Sushi Paradise', '12:00', '22:00', 10),
('Burger House', '10:00', '21:00', 20);

-- Insert tables for Restaurant 1 (The Great Italian)
INSERT INTO tables (restaurant_id, table_number, capacity) VALUES
(1, 1, 2),
(1, 2, 2),
(1, 3, 4),
(1, 4, 4),
(1, 5, 4),
(1, 6, 6),
(1, 7, 6),
(1, 8, 8);

-- Insert tables for Restaurant 2 (Sushi Paradise)
INSERT INTO tables (restaurant_id, table_number, capacity) VALUES
(2, 1, 2),
(2, 2, 4),
(2, 3, 4),
(2, 4, 6),
(2, 5, 8);

-- Insert tables for Restaurant 3 (Burger House)
INSERT INTO tables (restaurant_id, table_number, capacity) VALUES
(3, 1, 2),
(3, 2, 2),
(3, 3, 2),
(3, 4, 4),
(3, 5, 4),
(3, 6, 4),
(3, 7, 6);

-- Insert sample reservations (use future dates or adjust as needed)
INSERT INTO reservations
(restaurant_id, table_id, customer_name, customer_phone, party_size,
 reservation_date, start_time, end_time, duration_minutes, status)
VALUES
(1, 3, 'John Doe', '+1234567890', 4, CURRENT_DATE + 1, '19:00', '21:00', 120, 'confirmed'),
(1, 6, 'Jane Smith', '+1987654321', 6, CURRENT_DATE + 1, '18:00', '20:00', 120, 'confirmed'),
(2, 2, 'Bob Johnson', '+1555555555', 4, CURRENT_DATE + 1, '19:30', '21:00', 90, 'pending'),
(3, 4, 'Alice Brown', '+1444444444', 4, CURRENT_DATE + 2, '12:00', '13:30', 90, 'confirmed');

-- Verify data
SELECT 'Restaurants:' as info;
SELECT id, name, opening_time, closing_time, total_tables FROM restaurants;

SELECT 'Tables:' as info;
SELECT t.id, r.name as restaurant, t.table_number, t.capacity
FROM tables t
JOIN restaurants r ON t.restaurant_id = r.id
ORDER BY r.id, t.table_number;

SELECT 'Reservations:' as info;
SELECT res.id, r.name as restaurant, t.table_number, res.customer_name,
       res.party_size, res.reservation_date, res.start_time, res.status
FROM reservations res
JOIN restaurants r ON res.restaurant_id = r.id
JOIN tables t ON res.table_id = t.id
ORDER BY res.reservation_date, res.start_time;
