import { Router } from "express";
import { auth } from "../../middleware/auth.middleware.js";
import { bookingController } from "./booking.controller.js";

const bookingRouter = Router();

bookingRouter.post("/", auth("attendee", "organizer"), bookingController.createBooking);
bookingRouter.get("/", auth("attendee", "organizer"), bookingController.getMyBookings);

export default bookingRouter;
