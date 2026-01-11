import pool from '../database/connection';
import { CreateTableDTO, Table } from '../types';
import { AppError } from '../middleware/errorHandler';

export class TableService {
  async createTable(data: CreateTableDTO): Promise<Table> {
    const { restaurant_id, table_number, capacity } = data;

    const restaurantExists = await pool.query(
      'SELECT id FROM restaurants WHERE id = $1',
      [restaurant_id]
    );

    if (restaurantExists.rows.length === 0) {
      throw new AppError('Restaurant not found', 404);
    }

    const existingTable = await pool.query(
      'SELECT id FROM tables WHERE restaurant_id = $1 AND table_number = $2',
      [restaurant_id, table_number]
    );

    if (existingTable.rows.length > 0) {
      throw new AppError(
        'Table number already exists in this restaurant',
        400
      );
    }

    if (capacity < 1) {
      throw new AppError('Table capacity must be at least 1', 400);
    }

    const result = await pool.query<Table>(
      `INSERT INTO tables (restaurant_id, table_number, capacity)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [restaurant_id, table_number, capacity]
    );

    return result.rows[0];
  }

  async getTablesByRestaurant(restaurantId: number): Promise<Table[]> {
    const result = await pool.query<Table>(
      'SELECT * FROM tables WHERE restaurant_id = $1 ORDER BY table_number',
      [restaurantId]
    );

    return result.rows;
  }

  async getTableById(id: number): Promise<Table | null> {
    const result = await pool.query<Table>(
      'SELECT * FROM tables WHERE id = $1',
      [id]
    );

    return result.rows[0] || null;
  }

  async deleteTable(id: number): Promise<void> {
    const result = await pool.query('DELETE FROM tables WHERE id = $1', [id]);

    if (result.rowCount === 0) {
      throw new AppError('Table not found', 404);
    }
  }
}
