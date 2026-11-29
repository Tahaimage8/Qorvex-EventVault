import { pool } from "../../config/db.js";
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
const getEvent = async () => {
  const result = await pool.query(
    `SELECT * FROM events`,

  );
  return result.rows[0];
}


export const eventService = {
  createEvent,
  getEvent,
};