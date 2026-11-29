import { RequestHandler } from "express";
import { eventService } from "./event.service.js";

//! create event
const createEvent: RequestHandler = async (req, res) => {
  try {
    const { title, description, category, date, location, total_seats, price } = req.body;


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


//! get single event by id
const getSingleEvent: RequestHandler = async (req, res) => {
  try {
    const id = Number(req.params.id);


    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }
    const result = await eventService.getSingleEvent(id);
    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    console.error("Error retrieving single event:", error);
    return res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};

//! update event by id
const updateEvent: RequestHandler = async (req, res) => {
  try {
    const id = Number(req.params.id);


    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const { title, description, category, date, location, total_seats, price } = req.body;

    if (total_seats !== undefined && (typeof total_seats !== "number" || total_seats <= 0)) {
      return res.status(400).json({
        success: false,
        message: "total_seats must be a positive number greater than 0",
      });
    }

    if (price !== undefined && (typeof price !== "number" || price < 0)) {
      return res.status(400).json({
        success: false,
        message: "price must be a non-negative number",
      });
    }

    let parsedDate: Date | undefined;
    if (date !== undefined) {
      parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid date format",
        });
      }
    }
    const organizerId = req.user!.id;
    const result = await eventService.updateEvent(id, organizerId, {
      title,
      description,
      category,
      date: parsedDate,
      location,
      total_seats,
      price,
    });

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error: any) {
    const statusCode = error?.statusCode || 500;
    return res.status(statusCode).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};

//! delete event by id
const deleteEvent: RequestHandler = async (req, res) => {
  try {
    const id = Number(req.params.id);


    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }
    const organizerId = req.user!.id;
    await eventService.deleteEvent(id, organizerId);
    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error: any) {
    const statusCode = error?.statusCode || 500;
    return res.status(statusCode).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};


export const eventController = {
  createEvent,
  getEvent,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
