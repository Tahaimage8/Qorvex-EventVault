import { RequestHandler } from "express";
import { authService } from "./auth.service.js";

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

        const result = await authService.register({
            name,
            email,
            password,
            role: userRole
        });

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
// TODO: LOgin Function here



const login: RequestHandler = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // 400 Validation check
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const result = await authService.login(email, password);

        // 200 OK
        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });
    } catch (error: any) {
        const message = error?.message || "Invalid email or password";
        if (message === "Invalid email or password") {
            return res.status(401).json({
                success: false,
                message
            });
        }

        console.error("Login error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

export const authController = { register, login };
