import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { UserRole } from "@workspace/db";

const JWT_SECRET = process.env["JWT_SECRET"] ?? "agencyflow-dev-secret-change-in-prod";

if (process.env["NODE_ENV"] === "production" && !process.env["JWT_SECRET"]) {
  throw new Error("JWT_SECRET environment variable must be set in production.");
}

export type UserRole = "admin" | "manager" | "employee";

export interface JwtPayload {
  userId: number;
  email: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers["authorization"];
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

<<<<<<< HEAD
/** Role-based access control middleware */
export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
=======
export function requireRole(allowedRoles: UserRole | UserRole[]) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return (req: Request, res: Response, next: NextFunction) => {
>>>>>>> febab6e72b1875347b8f5341918b14359e5ae23c
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
<<<<<<< HEAD
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: "Forbidden: insufficient permissions" });
      return;
    }
=======

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: "Forbidden: insufficient role permissions" });
      return;
    }

>>>>>>> febab6e72b1875347b8f5341918b14359e5ae23c
    next();
  };
}

<<<<<<< HEAD
=======
export const requireAdmin = requireRole("admin");
export const requireManager = requireRole(["admin", "manager"]);
export const requireEmployee = requireRole(["admin", "manager", "employee"]);

>>>>>>> febab6e72b1875347b8f5341918b14359e5ae23c
export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}
