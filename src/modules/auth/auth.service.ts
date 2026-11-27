import { pool } from "../../config/db.js";
import { passwordHelpers } from "../../utils/passwordHelpers.js";
import { IUser } from "./auth.interface.js";

const register = async (payload: IUser) => {
    const { name, email, password, role } = payload;
    //! hash
    const hashedPassword = await passwordHelpers.hashPassword(password);
    //! createDB
    const result = await pool.query(
        `INSERT INTO users (name, email, password, role) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, name, email, role, created_at, updated_at`,
        [name, email, hashedPassword, role || 'attendee']
    );

    return result;
};

export const authService = {
    register
};
