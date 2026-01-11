import request from 'supertest';
import app from '../app';
import pool from '../database/connection';

describe('Restaurant API', () => {
  let restaurantId: number;

  afterAll(async () => {
    await pool.query('DELETE FROM restaurants WHERE name LIKE $1', ['Test%']);
    await pool.end();
  });

  describe('POST /api/restaurants', () => {
    it('should create a new restaurant', async () => {
      const response = await request(app)
        .post('/api/restaurants')
        .send({
          name: 'Test Restaurant',
          opening_time: '10:00',
          closing_time: '22:00',
          total_tables: 10,
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.name).toBe('Test Restaurant');

      restaurantId = response.body.data.id;
    });

    it('should fail with invalid opening/closing time', async () => {
      const response = await request(app)
        .post('/api/restaurants')
        .send({
          name: 'Test Restaurant 2',
          opening_time: '22:00',
          closing_time: '10:00',
          total_tables: 10,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should fail with missing required fields', async () => {
      const response = await request(app)
        .post('/api/restaurants')
        .send({
          name: 'Test Restaurant 3',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/restaurants/:id', () => {
    it('should get restaurant details', async () => {
      const response = await request(app).get(
        `/api/restaurants/${restaurantId}`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(restaurantId);
    });

    it('should return 404 for non-existent restaurant', async () => {
      const response = await request(app).get('/api/restaurants/99999');

      expect(response.status).toBe(404);
    });
  });

  describe('GET /api/restaurants', () => {
    it('should get all restaurants', async () => {
      const response = await request(app).get('/api/restaurants');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });
});
