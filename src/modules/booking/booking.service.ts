import { pool } from "../../config/db.js";
import { AppError } from "../../utils/appError.js";
import { IBooking } from "./booking.interface.js";

const createBooking = async (payload: IBooking) => {
  const { event_id, attendee_id, tickets_booked } = payload;

  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [event_id]);
  const event = eventResult.rows[0];
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id === attendee_id) {
    throw new AppError(403, "Organizers cannot book their own events");
  }


  if (new Date(event.date) <= new Date()) {
    throw new AppError(400, "Event has already passed");
  }


  const seatUpdate = await pool.query(
    `UPDATE events
     SET available_seats = available_seats - $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2 AND available_seats >= $1
     RETURNING *`,
    [tickets_booked, event_id]
  );

  if (seatUpdate.rows.length === 0) {
    throw new AppError(400, "Insufficient available seats");
  }


  const total_price = Number(event.price) * tickets_booked;
  const result = await pool.query(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [event_id, attendee_id, tickets_booked, total_price]
  );

  return result.rows[0];
};

const getMyBookings = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title, e.date, e.location
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId]
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.title,
      date: row.date,
      location: row.location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

export const bookingService = {
  createBooking,
  getMyBookings,
};
