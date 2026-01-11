import { Router } from 'express';
import { body } from 'express-validator';
import {
  createRestaurant,
  getRestaurant,
  getAllRestaurants,
} from '../controllers/restaurantController';
import { validateRequest } from '../middleware/validation';

const router = Router();

router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Restaurant name is required'),
    body('opening_time')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Invalid opening time format (HH:MM)'),
    body('closing_time')
      .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
      .withMessage('Invalid closing time format (HH:MM)'),
    body('total_tables')
      .isInt({ min: 1 })
      .withMessage('Total tables must be at least 1'),
    validateRequest,
  ],
  createRestaurant
);

router.get('/', getAllRestaurants);

router.get('/:id', getRestaurant);

export default router;
