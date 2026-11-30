import { Router } from "express";
import { auth } from "../../middleware/auth.middleware.js";
import { bookingController } from "./booking.controller.js";

const bookingRouter = Router();

bookingRouter.post("/", auth("attendee", "organizer"), bookingController.createBooking);

export default bookingRouter;
