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


export const eventService = {
  createEvent,
  getEvent,
};