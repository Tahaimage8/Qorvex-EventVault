import { pool } from "../../config/db.js";
import { AppError } from "../../utils/appError.js";
import { IEvent } from "./event.interface.js";

const createEvent = async (payload: IEvent) => {
  const { title, description, category, date, location, total_seats, price, organizer_id } = payload;

  const result = await pool.query(
    `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) 
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8) 
     RETURNING *`,
    [title, description, category, date, location, total_seats, price, organizer_id]
  );

  return result.rows[0];
};
const getEvent = async (search?: string) => {
  let sql = `SELECT * FROM events ORDER BY created_at DESC`;
  let params: any[] = [];
  if (search && search.trim() !== "") {
    sql = `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC`;
    params = [`%${search.trim()}%`];
  }
  const result = await pool.query(sql, params);
  return result.rows;
};

// ! get single event by id
const getSingleEvent = async (id: number) => {

  const eventResult = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [id]
  );
  const event = eventResult.rows[0];
  if (!event) {
    return null;
  }
  const organizerResult = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [event.organizer_id]
  );
  return {
    ...event,
    organizer: organizerResult.rows[0] || null,
  };
};


const updateEvent = async (
  id: number,
  organizerId: number,
  payload: Partial<IEvent>
) => {
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [id]);
  const event = eventResult.rows[0];
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "Forbidden: You can only update your own events");
  }
  const updates: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "price",
  ] as const;

  for (const field of allowedFields) {
    if (payload[field] !== undefined) {
      updates.push(`${field} = $${paramIndex}`);
      values.push(payload[field]);
      paramIndex++;
    }
  }

  if (payload.total_seats !== undefined) {
    const sold = event.total_seats - event.available_seats;
    const newAvailableSeats = payload.total_seats - sold;
    if (newAvailableSeats < 0) {
      throw new AppError(
        400,
        `Cannot reduce total_seats below confirmed tickets sold (${sold})`
      );
    }
    updates.push(`total_seats = $${paramIndex}`);
    values.push(payload.total_seats);
    paramIndex++;

    updates.push(`available_seats = $${paramIndex}`);
    values.push(newAvailableSeats);
    paramIndex++;
  }
  if (updates.length === 0) {
    throw new AppError(400, "At least one updatable field is required");
  }
  updates.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(id);
  const query = `
    UPDATE events
    SET ${updates.join(", ")}
    WHERE id = $${paramIndex}
    RETURNING *
  `;
  const updatedResult = await pool.query(query, values);
  return updatedResult.rows[0];
};


//! delete event by id
const deleteEvent = async (id: number, organizerId: number) => {
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [id]);
  const event = eventResult.rows[0];
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "Forbidden: You can only delete your own events");
  }
  try {
    const bookingCheck = await pool.query(
      `SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
      [id]
    );
    if (bookingCheck.rows.length > 0) {
      throw new AppError(400, "Cannot delete event with confirmed bookings");
    }
  } catch (err: any) {

    if (err?.code !== "42P01") {
      throw err;
    }
  }
  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);
  return null;
};

export const eventService = {
  createEvent,
  getEvent,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};