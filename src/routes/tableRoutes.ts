import { Router } from 'express';
import { body } from 'express-validator';
import {
  createTable,
  getTablesByRestaurant,
  deleteTable,
} from '../controllers/tableController';
import { validateRequest } from '../middleware/validation';

const router = Router();

router.post(
  '/',
  [
    body('restaurant_id')
      .isInt({ min: 1 })
      .withMessage('Valid restaurant ID is required'),
    body('table_number')
      .isInt({ min: 1 })
      .withMessage('Table number must be at least 1'),
    body('capacity')
      .isInt({ min: 1 })
      .withMessage('Table capacity must be at least 1'),
    validateRequest,
  ],
  createTable
);

router.get('/restaurant/:restaurantId', getTablesByRestaurant);

router.delete('/:id', deleteTable);

export default router;
