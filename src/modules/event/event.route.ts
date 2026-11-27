import { Router } from "express";
import { eventController } from "./event.controller.js";
import { auth } from "../../middleware/auth.middleware.js";

const eventRouter = Router();

eventRouter.post("/", auth("organizer"), eventController.createEvent);

export default eventRouter;
