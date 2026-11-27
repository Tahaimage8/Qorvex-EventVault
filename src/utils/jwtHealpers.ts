import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config/index.js";

const generateToken = (payload: JwtPayload) => {
    return jwt.sign(payload, config.jwtSecret as string, {
        expiresIn: (config.jwtExpiresIn || "7d") as any,
    });
};

const verifyToken = (token: string) => {
    return jwt.verify(token, config.jwtSecret as string) as JwtPayload;
};

export const jwtHelpers = {
    generateToken,
    verifyToken
};
