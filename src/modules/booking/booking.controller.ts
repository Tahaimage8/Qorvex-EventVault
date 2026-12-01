import { RequestHandler } from "express";
import { bookingService } from "./booking.service.js";

const createBooking: RequestHandler = async (req, res) => {
  try {
    const { event_id, tickets_booked } = req.body;

    if (!event_id || !tickets_booked || tickets_booked <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid event_id and tickets_booked (> 0) are required",
      });
    }

    const result = await bookingService.createBooking({
      event_id: Number(event_id),
      attendee_id: req.user!.id,
      tickets_booked: Number(tickets_booked),
    });

    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: any) {
    return res.status(error?.statusCode || 500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};

const getMyBookings: RequestHandler = async (req, res) => {
  try {
    const result = await bookingService.getMyBookings(req.user!.id);

    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const cancelBooking: RequestHandler = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const result = await bookingService.cancelBooking(id, req.user!.id);

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error: any) {
    return res.status(error?.statusCode || 500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};

export const bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
