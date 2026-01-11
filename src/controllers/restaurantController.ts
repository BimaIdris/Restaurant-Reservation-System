import { Request, Response } from 'express';
import { RestaurantService } from '../services/restaurantService';
import { asyncHandler } from '../middleware/errorHandler';
import { CreateRestaurantDTO } from '../types';

const restaurantService = new RestaurantService();

export const createRestaurant = asyncHandler(
  async (req: Request, res: Response) => {
    const data: CreateRestaurantDTO = req.body;
    const restaurant = await restaurantService.createRestaurant(data);

    res.status(201).json({
      success: true,
      data: restaurant,
      message: 'Restaurant created successfully',
    });
  }
);

export const getRestaurant = asyncHandler(
  async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const { date, time } = req.query;

    const restaurant = await restaurantService.getRestaurantWithAvailableTables(
      id,
      date as string,
      time as string
    );

    res.json({
      success: true,
      data: restaurant,
    });
  }
);

export const getAllRestaurants = asyncHandler(
  async (req: Request, res: Response) => {
    const restaurants = await restaurantService.getAllRestaurants();

    res.json({
      success: true,
      data: restaurants,
    });
  }
);
