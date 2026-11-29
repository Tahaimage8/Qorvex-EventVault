import { RequestHandler } from "express";
import { eventService } from "./event.service.js";

//! create event
const createEvent: RequestHandler = async (req, res) => {
  try {
    const { title, description, category, date, location, total_seats, price } = req.body;

    // 400 Validation checks
    if (
      !title ||
      !description ||
      !category ||
      !date ||
      !location ||
      total_seats === undefined ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All event fields (title, description, category, date, location, total_seats, price) are required",
      });
    }

    if (typeof total_seats !== "number" || total_seats <= 0) {
      return res.status(400).json({
        success: false,
        message: "total_seats must be a positive number greater than 0",
      });
    }

    if (typeof price !== "number" || price < 0) {
      return res.status(400).json({
        success: false,
        message: "price must be a non-negative number",
      });
    }

    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format",
      });
    }

    // Extract organizer_id strictly from authenticated user
    const organizer_id = req.user!.id;

    const result = await eventService.createEvent({
      title,
      description,
      category,
      date: parsedDate,
      location,
      total_seats,
      price,
      organizer_id,
    });

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error: any) {
    console.error("Error creating event:", error);
    return res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};
//! get event 
const getEvent: RequestHandler = async (req, res) => {
  try {
    const result = await eventService.getEvent(req.query.search as string);
    return res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    console.error("Error retrieving event:", error);
    return res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};


export const eventController = {
  createEvent,
  getEvent,
};
