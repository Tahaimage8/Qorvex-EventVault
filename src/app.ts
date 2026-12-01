import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import authRoutes from './modules/auth/auth.routes.js';
import eventRouter from './modules/event/event.route.js';
import bookingRouter from './modules/booking/booking.route.js';
import { globalErrorHandler } from './middleware/error.middleware.js';

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'EventHive API is running smoothly'
  });
});

app.use("/api/v1/auth", authRoutes)
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

app.use(globalErrorHandler);

export default app;
