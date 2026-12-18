import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User, { IUser } from "../models/User";
import { Request } from "express";

import mongoose from "mongoose";
import { findInMemoryUserById } from "../utils/userStore";

export interface AuthRequest extends Request {
  user?: IUser | any;
}

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  let token: string | undefined;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "super_secret_developer_hub_jwt_key_2026"
      ) as { id: string };

      if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(decoded.id)) {
        try {
          const user = await User.findById(decoded.id).select("-password");
          if (user) {
            req.user = user;
            return next();
          }
        } catch {
          // DB error fallback to in-memory store
        }
      }

      // Check in-memory store for real registered/Google users
      const memUser = findInMemoryUserById(decoded.id);
      if (memUser) {
        req.user = memUser;
        return next();
      }

      res.status(401).json({ success: false, message: "User not found or session expired" });
      return;
    } catch (error) {
      console.error("[Auth Middleware Error]:", error);
      res.status(401).json({ success: false, message: "Not authorized, token failed" });
      return;
    }
  }

  res.status(401).json({ success: false, message: "Not authorized, please log in" });
};
