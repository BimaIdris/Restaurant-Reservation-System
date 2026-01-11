import request from 'supertest';
import app from '../app';
import pool from '../database/connection';

describe('Table API', () => {
  let restaurantId: number;
  let tableId: number;

  beforeAll(async () => {
    const restaurant = await pool.query(
      `INSERT INTO restaurants (name, opening_time, closing_time, total_tables)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      ['Test Restaurant for Tables', '10:00', '22:00', 10]
    );
    restaurantId = restaurant.rows[0].id;
  });

  afterAll(async () => {
    await pool.query('DELETE FROM restaurants WHERE id = $1', [restaurantId]);
    await pool.end();
  });

  describe('POST /api/tables', () => {
    it('should create a new table', async () => {
      const response = await request(app)
        .post('/api/tables')
        .send({
          restaurant_id: restaurantId,
          table_number: 1,
          capacity: 4,
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.table_number).toBe(1);
      expect(response.body.data.capacity).toBe(4);

      tableId = response.body.data.id;
    });

    it('should fail with duplicate table number', async () => {
      const response = await request(app)
        .post('/api/tables')
        .send({
          restaurant_id: restaurantId,
          table_number: 1,
          capacity: 4,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should fail with non-existent restaurant', async () => {
      const response = await request(app)
        .post('/api/tables')
        .send({
          restaurant_id: 99999,
          table_number: 2,
          capacity: 4,
        });

      expect(response.status).toBe(404);
    });
  });

  describe('GET /api/tables/restaurant/:restaurantId', () => {
    it('should get all tables for a restaurant', async () => {
      const response = await request(app).get(
        `/api/tables/restaurant/${restaurantId}`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });
});
