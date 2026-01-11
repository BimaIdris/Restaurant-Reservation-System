import request from 'supertest';
import app from '../app';
import pool from '../database/connection';

describe('Reservation API', () => {
  let restaurantId: number;
  let tableId: number;
  let reservationId: number;

  beforeAll(async () => {
    const restaurant = await pool.query(
      `INSERT INTO restaurants (name, opening_time, closing_time, total_tables)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      ['Test Restaurant for Reservations', '10:00', '22:00', 10]
    );
    restaurantId = restaurant.rows[0].id;

    const table = await pool.query(
      `INSERT INTO tables (restaurant_id, table_number, capacity)
       VALUES ($1, $2, $3) RETURNING id`,
      [restaurantId, 1, 4]
    );
    tableId = table.rows[0].id;
  });

  afterAll(async () => {
    await pool.query('DELETE FROM restaurants WHERE id = $1', [restaurantId]);
    await pool.end();
  });

  describe('POST /api/reservations', () => {
    it('should create a new reservation', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const date = tomorrow.toISOString().split('T')[0];

      const response = await request(app)
        .post('/api/reservations')
        .send({
          restaurant_id: restaurantId,
          customer_name: 'John Doe',
          customer_phone: '+1234567890',
          party_size: 4,
          reservation_date: date,
          start_time: '19:00',
          duration_minutes: 120,
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.customer_name).toBe('John Doe');

      reservationId = response.body.data.id;
    });

    it('should fail to create overlapping reservation', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const date = tomorrow.toISOString().split('T')[0];

      const response = await request(app)
        .post('/api/reservations')
        .send({
          restaurant_id: restaurantId,
          customer_name: 'Jane Doe',
          customer_phone: '+1234567891',
          party_size: 4,
          reservation_date: date,
          start_time: '20:00',
          duration_minutes: 120,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should fail with reservation outside operating hours', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const date = tomorrow.toISOString().split('T')[0];

      const response = await request(app)
        .post('/api/reservations')
        .send({
          restaurant_id: restaurantId,
          customer_name: 'Bob Smith',
          customer_phone: '+1234567892',
          party_size: 2,
          reservation_date: date,
          start_time: '09:00',
          duration_minutes: 120,
        });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/reservations/check-availability', () => {
    it('should check table availability', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const date = tomorrow.toISOString().split('T')[0];

      const response = await request(app)
        .post('/api/reservations/check-availability')
        .send({
          restaurant_id: restaurantId,
          party_size: 2,
          reservation_date: date,
          start_time: '14:00',
          duration_minutes: 90,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('available');
    });
  });

  describe('GET /api/reservations/restaurant/:restaurantId/date/:date', () => {
    it('should get all reservations for a specific date', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const date = tomorrow.toISOString().split('T')[0];

      const response = await request(app).get(
        `/api/reservations/restaurant/${restaurantId}/date/${date}`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('GET /api/reservations/restaurant/:restaurantId/available-slots', () => {
    it('should get available time slots', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 2);
      const date = tomorrow.toISOString().split('T')[0];

      const response = await request(app).get(
        `/api/reservations/restaurant/${restaurantId}/available-slots?party_size=2&date=${date}`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('PATCH /api/reservations/:id/cancel', () => {
    it('should cancel a reservation', async () => {
      const response = await request(app).patch(
        `/api/reservations/${reservationId}/cancel`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('cancelled');
    });
  });
});
