import pool from '../database/connection';
import {
  CreateReservationDTO,
  Reservation,
  AvailabilityCheckDTO,
  TimeSlot,
} from '../types';
import { AppError } from '../middleware/errorHandler';
import { getCached, setCached, deleteCached } from '../utils/cache';

export class ReservationService {
  async createReservation(data: CreateReservationDTO): Promise<Reservation> {
    const {
      restaurant_id,
      customer_name,
      customer_phone,
      party_size,
      reservation_date,
      start_time,
      duration_minutes,
    } = data;

    const restaurant = await pool.query(
      'SELECT * FROM restaurants WHERE id = $1',
      [restaurant_id]
    );

    if (restaurant.rows.length === 0) {
      throw new AppError('Restaurant not found', 404);
    }

    const { opening_time, closing_time } = restaurant.rows[0];

    if (start_time < opening_time || start_time >= closing_time) {
      throw new AppError(
        `Reservations must be between ${opening_time} and ${closing_time}`,
        400
      );
    }

    const end_time = this.calculateEndTime(start_time, duration_minutes);

    if (end_time > closing_time) {
      throw new AppError(
        'Reservation extends beyond restaurant closing time',
        400
      );
    }

    const availableTable = await this.findAvailableTable(
      restaurant_id,
      party_size,
      reservation_date,
      start_time,
      end_time
    );

    if (!availableTable) {
      throw new AppError(
        'No available tables for the requested time and party size',
        400
      );
    }

    const result = await pool.query<Reservation>(
      `INSERT INTO reservations
       (restaurant_id, table_id, customer_name, customer_phone, party_size,
        reservation_date, start_time, end_time, duration_minutes, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        restaurant_id,
        availableTable.id,
        customer_name,
        customer_phone,
        party_size,
        reservation_date,
        start_time,
        end_time,
        duration_minutes,
        'pending',
      ]
    );

    await deleteCached(`availability:${restaurant_id}:*`);

    this.sendConfirmation(result.rows[0]);

    return result.rows[0];
  }

  async checkAvailability(data: AvailabilityCheckDTO): Promise<boolean> {
    const {
      restaurant_id,
      party_size,
      reservation_date,
      start_time,
      duration_minutes,
    } = data;

    const cacheKey = `availability:${restaurant_id}:${reservation_date}:${start_time}:${party_size}`;
    const cached = await getCached<boolean>(cacheKey);

    if (cached !== null) {
      return cached;
    }

    const end_time = this.calculateEndTime(start_time, duration_minutes);

    const availableTable = await this.findAvailableTable(
      restaurant_id,
      party_size,
      reservation_date,
      start_time,
      end_time
    );

    const isAvailable = availableTable !== null;
    await setCached(cacheKey, isAvailable, 60);

    return isAvailable;
  }

  async getReservationsByDate(
    restaurantId: number,
    date: string
  ): Promise<Reservation[]> {
    const result = await pool.query<Reservation>(
      `SELECT r.*, t.table_number, t.capacity
       FROM reservations r
       JOIN tables t ON r.table_id = t.id
       WHERE r.restaurant_id = $1 AND r.reservation_date = $2
       ORDER BY r.start_time`,
      [restaurantId, date]
    );

    return result.rows;
  }

  async getAvailableTimeSlots(
    restaurantId: number,
    partySize: number,
    date: string
  ): Promise<TimeSlot[]> {
    const restaurant = await pool.query(
      'SELECT opening_time, closing_time FROM restaurants WHERE id = $1',
      [restaurantId]
    );

    if (restaurant.rows.length === 0) {
      throw new AppError('Restaurant not found', 404);
    }

    const { opening_time, closing_time } = restaurant.rows[0];

    const slots: TimeSlot[] = [];
    const slotDuration = 30;

    let currentTime = opening_time;

    while (currentTime < closing_time) {
      const endTime = this.calculateEndTime(currentTime, slotDuration);

      if (endTime > closing_time) break;

      const availableTables = await this.getAvailableTablesForSlot(
        restaurantId,
        partySize,
        date,
        currentTime,
        endTime
      );

      if (availableTables.length > 0) {
        slots.push({
          start_time: currentTime,
          end_time: endTime,
          available_tables: availableTables,
        });
      }

      currentTime = endTime;
    }

    return slots;
  }

  async updateReservationStatus(
    id: number,
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  ): Promise<Reservation> {
    const result = await pool.query<Reservation>(
      `UPDATE reservations
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      throw new AppError('Reservation not found', 404);
    }

    await deleteCached(`availability:${result.rows[0].restaurant_id}:*`);

    return result.rows[0];
  }

  async cancelReservation(id: number): Promise<Reservation> {
    return this.updateReservationStatus(id, 'cancelled');
  }

  async modifyReservation(
    id: number,
    updates: Partial<CreateReservationDTO>
  ): Promise<Reservation> {
    const existing = await pool.query<Reservation>(
      'SELECT * FROM reservations WHERE id = $1',
      [id]
    );

    if (existing.rows.length === 0) {
      throw new AppError('Reservation not found', 404);
    }

    const reservation = existing.rows[0];

    if (reservation.status === 'cancelled') {
      throw new AppError('Cannot modify cancelled reservation', 400);
    }

    const updatedData = {
      ...reservation,
      ...updates,
    };

    await this.cancelReservation(id);

    try {
      return await this.createReservation({
        restaurant_id: updatedData.restaurant_id,
        customer_name: updatedData.customer_name,
        customer_phone: updatedData.customer_phone,
        party_size: updatedData.party_size,
        reservation_date: updatedData.reservation_date,
        start_time: updatedData.start_time,
        duration_minutes: updatedData.duration_minutes,
      });
    } catch (error) {
      await pool.query(
        `UPDATE reservations SET status = 'pending' WHERE id = $1`,
        [id]
      );
      throw error;
    }
  }

  private async findAvailableTable(
    restaurantId: number,
    partySize: number,
    date: string,
    startTime: string,
    endTime: string
  ): Promise<{ id: number; capacity: number } | null> {
    const result = await pool.query<{ id: number; capacity: number }>(
      `SELECT t.id, t.capacity
       FROM tables t
       WHERE t.restaurant_id = $1
       AND t.capacity >= $2
       AND t.id NOT IN (
         SELECT r.table_id
         FROM reservations r
         WHERE r.restaurant_id = $1
         AND r.reservation_date = $3
         AND r.status NOT IN ('cancelled')
         AND (
           (r.start_time < $5 AND r.end_time > $4)
           OR (r.start_time >= $4 AND r.start_time < $5)
         )
       )
       ORDER BY t.capacity ASC
       LIMIT 1`,
      [restaurantId, partySize, date, startTime, endTime]
    );

    return result.rows[0] || null;
  }

  private async getAvailableTablesForSlot(
    restaurantId: number,
    partySize: number,
    date: string,
    startTime: string,
    endTime: string
  ): Promise<number[]> {
    const result = await pool.query<{ id: number }>(
      `SELECT t.id
       FROM tables t
       WHERE t.restaurant_id = $1
       AND t.capacity >= $2
       AND t.id NOT IN (
         SELECT r.table_id
         FROM reservations r
         WHERE r.restaurant_id = $1
         AND r.reservation_date = $3
         AND r.status NOT IN ('cancelled')
         AND (
           (r.start_time < $5 AND r.end_time > $4)
           OR (r.start_time >= $4 AND r.start_time < $5)
         )
       )`,
      [restaurantId, partySize, date, startTime, endTime]
    );

    return result.rows.map((row) => row.id);
  }

  private calculateEndTime(startTime: string, durationMinutes: number): string {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + durationMinutes;
    const endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMinutes
      .toString()
      .padStart(2, '0')}:00`;
  }

  private sendConfirmation(reservation: Reservation): void {
    console.log('=== RESERVATION CONFIRMATION ===');
    console.log(`Customer: ${reservation.customer_name}`);
    console.log(`Phone: ${reservation.customer_phone}`);
    console.log(`Date: ${reservation.reservation_date}`);
    console.log(`Time: ${reservation.start_time} - ${reservation.end_time}`);
    console.log(`Party Size: ${reservation.party_size}`);
    console.log(`Status: ${reservation.status}`);
    console.log(`Confirmation sent to ${reservation.customer_phone}`);
    console.log('================================');
  }
}
