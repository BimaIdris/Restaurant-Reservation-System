import { Request, Response } from 'express';
import { ReservationService } from '../services/reservationService';
import { asyncHandler } from '../middleware/errorHandler';
import { CreateReservationDTO, AvailabilityCheckDTO } from '../types';

const reservationService = new ReservationService();

export const createReservation = asyncHandler(
  async (req: Request, res: Response) => {
    const data: CreateReservationDTO = req.body;
    const reservation = await reservationService.createReservation(data);

    res.status(201).json({
      success: true,
      data: reservation,
      message: 'Reservation created successfully',
    });
  }
);

export const checkAvailability = asyncHandler(
  async (req: Request, res: Response) => {
    const data: AvailabilityCheckDTO = req.body;
    const isAvailable = await reservationService.checkAvailability(data);

    res.json({
      success: true,
      data: { available: isAvailable },
    });
  }
);

export const getReservationsByDate = asyncHandler(
  async (req: Request, res: Response) => {
    const restaurantId = parseInt(req.params.restaurantId);
    const date = req.params.date;

    const reservations = await reservationService.getReservationsByDate(
      restaurantId,
      date
    );

    res.json({
      success: true,
      data: reservations,
    });
  }
);

export const getAvailableTimeSlots = asyncHandler(
  async (req: Request, res: Response) => {
    const restaurantId = parseInt(req.params.restaurantId);
    const partySize = parseInt(req.query.party_size as string);
    const date = req.query.date as string;

    const slots = await reservationService.getAvailableTimeSlots(
      restaurantId,
      partySize,
      date
    );

    res.json({
      success: true,
      data: slots,
    });
  }
);

export const updateReservationStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const { status } = req.body;

    const reservation = await reservationService.updateReservationStatus(
      id,
      status
    );

    res.json({
      success: true,
      data: reservation,
      message: 'Reservation status updated successfully',
    });
  }
);

export const cancelReservation = asyncHandler(
  async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const reservation = await reservationService.cancelReservation(id);

    res.json({
      success: true,
      data: reservation,
      message: 'Reservation cancelled successfully',
    });
  }
);

export const modifyReservation = asyncHandler(
  async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const updates = req.body;

    const reservation = await reservationService.modifyReservation(
      id,
      updates
    );

    res.json({
      success: true,
      data: reservation,
      message: 'Reservation modified successfully',
    });
  }
);
