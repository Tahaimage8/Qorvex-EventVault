import { RequestHandler } from "express";
import { passwordHelpers } from "../../utils/passwordHelpers.js";
import { pool } from "../../config/db.js";

const register: RequestHandler = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        //! Validation fail
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email, and password are required"
            });
        }

        const userRole = role || "attendee";
        if (userRole !== "attendee" && userRole !== "organizer") {
            return res.status(400).json({
                success: false,
                message: "Role must be either 'attendee' or 'organizer'"
            });
        }
        //! hash
        const hashedPassword = await passwordHelpers.hashPassword(password);
        //! createDB
        const result = await pool.query(
            `INSERT INTO users (name, email, password, role) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, name, email, role, created_at, updated_at`,
            [name, email, hashedPassword, userRole]
        );

        //? created
        
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result.rows[0]
        });

    } catch (error: any) {
        //! 409 Email
        if (error?.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        console.error("Error registering user:", error);
        return res.status(500).json({
            success: false,
            message: error?.message || "Internal Server Error"
        });
    }
};

export const authController = { register };
