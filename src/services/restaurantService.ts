import pool from '../database/connection';
import { CreateRestaurantDTO, Restaurant, Table } from '../types';
import { AppError } from '../middleware/errorHandler';

export class RestaurantService {
  async createRestaurant(data: CreateRestaurantDTO): Promise<Restaurant> {
    const { name, opening_time, closing_time, total_tables } = data;

    if (opening_time >= closing_time) {
      throw new AppError(
        'Opening time must be before closing time',
        400
      );
    }

    const result = await pool.query<Restaurant>(
      `INSERT INTO restaurants (name, opening_time, closing_time, total_tables)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, opening_time, closing_time, total_tables]
    );

    return result.rows[0];
  }

  async getRestaurantById(id: number): Promise<Restaurant | null> {
    const result = await pool.query<Restaurant>(
      'SELECT * FROM restaurants WHERE id = $1',
      [id]
    );

    return result.rows[0] || null;
  }

  async getRestaurantWithAvailableTables(
    id: number,
    date?: string,
    time?: string
  ): Promise<any> {
    const restaurant = await this.getRestaurantById(id);

    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    const tables = await pool.query<Table>(
      'SELECT * FROM tables WHERE restaurant_id = $1 ORDER BY table_number',
      [id]
    );

    if (!date || !time) {
      return {
        ...restaurant,
        tables: tables.rows,
      };
    }

    const availableTables = await this.getAvailableTablesAtTime(
      id,
      date,
      time
    );

    return {
      ...restaurant,
      tables: tables.rows.map((table) => ({
        ...table,
        is_available: availableTables.includes(table.id),
      })),
    };
  }

  async getAllRestaurants(): Promise<Restaurant[]> {
    const result = await pool.query<Restaurant>(
      'SELECT * FROM restaurants ORDER BY id'
    );
    return result.rows;
  }

  private async getAvailableTablesAtTime(
    restaurantId: number,
    date: string,
    time: string
  ): Promise<number[]> {
    const result = await pool.query<{ id: number }>(
      `SELECT t.id
       FROM tables t
       WHERE t.restaurant_id = $1
       AND t.id NOT IN (
         SELECT r.table_id
         FROM reservations r
         WHERE r.restaurant_id = $1
         AND r.reservation_date = $2
         AND r.status NOT IN ('cancelled')
         AND (
           (r.start_time <= $3 AND r.end_time > $3)
           OR (r.start_time < $3 AND r.end_time > $3)
         )
       )`,
      [restaurantId, date, time]
    );

    return result.rows.map((row) => row.id);
  }
}
