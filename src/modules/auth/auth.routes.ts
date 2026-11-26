import { Router } from "express";
import { authController } from "./auth.controller.js";


const authRoutes = Router();


authRoutes.post("/signup", authController.register);
export default authRoutes;