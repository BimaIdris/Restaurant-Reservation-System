import { Request, Response } from 'express';
import { TableService } from '../services/tableService';
import { asyncHandler } from '../middleware/errorHandler';
import { CreateTableDTO } from '../types';

const tableService = new TableService();

export const createTable = asyncHandler(
  async (req: Request, res: Response) => {
    const data: CreateTableDTO = req.body;
    const table = await tableService.createTable(data);

    res.status(201).json({
      success: true,
      data: table,
      message: 'Table created successfully',
    });
  }
);

export const getTablesByRestaurant = asyncHandler(
  async (req: Request, res: Response) => {
    const restaurantId = parseInt(req.params.restaurantId);
    const tables = await tableService.getTablesByRestaurant(restaurantId);

    res.json({
      success: true,
      data: tables,
    });
  }
);

export const deleteTable = asyncHandler(
  async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    await tableService.deleteTable(id);

    res.json({
      success: true,
      message: 'Table deleted successfully',
    });
  }
);
