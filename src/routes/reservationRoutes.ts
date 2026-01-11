import { Router } from 'express';
import { body } from 'express-validator';
import {
  createReservation,
  checkAvailability,
  getReservationsByDate,
  getAvailableTimeSlots,
  updateReservationStatus,
  cancelReservation,
  modifyReservation,
} from '../controllers/reservationController';
import { validateRequest } from '../middleware/validation';

const router = Router();

router.post(
  '/',
  [
    body('restaurant_id')
      .isInt({ min: 1 })
      .withMessage('Valid restaurant ID is required'),
    body('customer_name')
      .notEmpty()
      .withMessage('Customer name is required'),
    body('customer_phone')
      .matches(/^[\d\s\-\+\(\)]+$/)
      .withMessage('Invalid phone number format'),
    body('party_size')
      .isInt({ min: 1 })
      .withMessage('Party size must be at least 1'),
    body('reservation_date')
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Invalid date format (YYYY-MM-DD)'),
    body('start_time')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Invalid time format (HH:MM)'),
    body('duration_minutes')
      .isInt({ min: 30, max: 480 })
      .withMessage('Duration must be between 30 and 480 minutes'),
    validateRequest,
  ],
  createReservation
);

router.post(
  '/check-availability',
  [
    body('restaurant_id')
      .isInt({ min: 1 })
      .withMessage('Valid restaurant ID is required'),
    body('party_size')
      .isInt({ min: 1 })
      .withMessage('Party size must be at least 1'),
    body('reservation_date')
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Invalid date format (YYYY-MM-DD)'),
    body('start_time')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Invalid time format (HH:MM)'),
    body('duration_minutes')
      .isInt({ min: 30 })
      .withMessage('Duration must be at least 30 minutes'),
    validateRequest,
  ],
  checkAvailability
);

router.get('/restaurant/:restaurantId/date/:date', getReservationsByDate);

router.get('/restaurant/:restaurantId/available-slots', getAvailableTimeSlots);

router.patch(
  '/:id/status',
  [
    body('status')
      .isIn(['pending', 'confirmed', 'completed', 'cancelled'])
      .withMessage('Invalid status value'),
    validateRequest,
  ],
  updateReservationStatus
);

router.patch('/:id/cancel', cancelReservation);

router.put('/:id', modifyReservation);

export default router;
