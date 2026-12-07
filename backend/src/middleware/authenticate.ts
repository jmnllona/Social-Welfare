import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env.js";
import type { Role } from "../modules/auth/auth.types.js";

export function authenticate(request: Request, response: Response, next: NextFunction) {
  const token = request.header("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return response.status(401).json({ message: "Authentication is required." });
  try { request.user = jwt.verify(token, config.JWT_SECRET) as { id: string; role: Role; name: string; }; return next(); }
  catch { return response.status(401).json({ message: "Your session is invalid or has expired." }); }
}
export function authorize(...allowedRoles: Role[]) { return (request: Request, response: Response, next: NextFunction) => {
  if (!request.user || !allowedRoles.includes(request.user.role)) return response.status(403).json({ message: "You do not have access to this resource." });
  return next();
}; }
