export interface Restaurant {
  id: number;
  name: string;
  opening_time: string;
  closing_time: string;
  total_tables: number;
  created_at: Date;
  updated_at: Date;
}

export interface Table {
  id: number;
  restaurant_id: number;
  table_number: number;
  capacity: number;
  created_at: Date;
  updated_at: Date;
}

export interface Reservation {
  id: number;
  restaurant_id: number;
  table_id: number;
  customer_name: string;
  customer_phone: string;
  party_size: number;
  reservation_date: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

export interface CreateRestaurantDTO {
  name: string;
  opening_time: string;
  closing_time: string;
  total_tables: number;
}

export interface CreateTableDTO {
  restaurant_id: number;
  table_number: number;
  capacity: number;
}

export interface CreateReservationDTO {
  restaurant_id: number;
  customer_name: string;
  customer_phone: string;
  party_size: number;
  reservation_date: string;
  start_time: string;
  duration_minutes: number;
}

export interface AvailabilityCheckDTO {
  restaurant_id: number;
  party_size: number;
  reservation_date: string;
  start_time: string;
  duration_minutes: number;
}

export interface TimeSlot {
  start_time: string;
  end_time: string;
  available_tables: number[];
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
