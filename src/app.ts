import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import restaurantRoutes from './routes/restaurantRoutes';
import tableRoutes from './routes/tableRoutes';
import reservationRoutes from './routes/reservationRoutes';
import { errorHandler } from './middleware/errorHandler';

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Restaurant Reservation API',
    version: '1.0.0',
    endpoints: {
      restaurants: '/api/restaurants',
      tables: '/api/tables',
      reservations: '/api/reservations',
    },
  });
});

app.get('/health', (req: Request, res: Response) => {
  res.json({ success: true, status: 'healthy' });
});

app.use('/api/restaurants', restaurantRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/reservations', reservationRoutes);

app.use(errorHandler);

export default app;
