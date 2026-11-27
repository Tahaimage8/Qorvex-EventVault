import { Request, Response, NextFunction } from "express";
import { jwtHelpers } from "../utils/jwtHealpers.js";

export const auth = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: No token provided",
        });
      }

      // Support both "Bearer <TOKEN>" and "<TOKEN>"
      const token = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : authHeader.trim();

      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: Invalid token format",
        });
      }

      const decoded = jwtHelpers.verifyToken(token) as { id: number; role: string };
      req.user = { id: decoded.id, role: decoded.role };

      // Role check (403 Forbidden)
      if (allowedRoles.length > 0 && !allowedRoles.includes(decoded.role)) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: You do not have permission to perform this action",
        });
      }

      return next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Invalid or expired token",
      });
    }
  };
};
