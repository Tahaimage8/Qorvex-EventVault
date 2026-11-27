import { pool } from "../../config/db.js";
import { jwtHelpers } from "../../utils/jwtHealpers.js";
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

const login = async (email: string, password: string) => {
    const isUserExist = await pool.query<IUser>(
        `SELECT * FROM users WHERE email = $1`,
        [email]
    );

    const user = isUserExist.rows[0];
    
    if (!user) {
        throw new Error("Invalid email or password");
    }


    const isPasswordValid = await passwordHelpers.compareHash(password, user.password);
    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }


    const token = jwtHelpers.generateToken({ id: user.id, role: user.role });


    const { password: _, ...userWithoutPassword } = user;

    return {
        token,
        user: userWithoutPassword
    };
};

export const authService = {
    register,
    login
};
