import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export interface AuthenticatedRequest extends Request {
  auth?: {
    userId: string;
    schoolId: string | null;
    role: string;
  };
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : null;
  if (!token) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "development-only-secret") as {
      userId: string;
      schoolId: string | null;
      role: string;
    };
    req.auth = payload;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired session" });
  }
}
