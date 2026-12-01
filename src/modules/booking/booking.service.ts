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

const cancelBooking = async (bookingId: number, userId: number) => {
  // 1. Find booking (404)
  const bookingResult = await pool.query(`SELECT * FROM bookings WHERE id = $1`, [bookingId]);
  const booking = bookingResult.rows[0];
  if (!booking) {
    throw new AppError(404, "Booking not found");
  }


  if (booking.attendee_id !== userId) {
    throw new AppError(403, "Forbidden: You can only cancel your own booking");
  }

  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  const eventResult = await pool.query(`SELECT date FROM events WHERE id = $1`, [booking.event_id]);
  const event = eventResult.rows[0];
  if (event && new Date(event.date) <= new Date()) {
    throw new AppError(400, "Cannot cancel booking for an event that has already passed");
  }


  const updatedBooking = await pool.query(
    `UPDATE bookings
     SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [bookingId]
  );


  await pool.query(
    `UPDATE events
     SET available_seats = available_seats + $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2`,
    [booking.tickets_booked, booking.event_id]
  );

  return updatedBooking.rows[0];
};

export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
