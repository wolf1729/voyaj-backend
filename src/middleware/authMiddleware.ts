import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../utils/jwt.js";
import User, { type UserDocument } from "../models/User.js";

// Adds req.user to Express's Request type. It lives here, not in a .d.ts file,
// because Vercel only type-checks files that are imported.
declare global {
  namespace Express {
    interface Request {
      /** Set by `protect` for an authenticated request. */
      user?: UserDocument;
    }
  }
}

/**
 * Express middleware that protects routes by verifying a Bearer JWT token.
 * Attaches the authenticated user to `req.user` if the token is valid.
 * @throws {Error} If no token is provided or the token is invalid/expired
 */
const protect = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  let token: string | undefined;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = verifyToken(token);

      const user = await User.findOne({ uid: decoded.uid });

      if (!user) {
        res.status(401);
        throw new Error('User not found');
      }

      req.user = user;
      next();
    } catch (error) {
      console.error(error);
      res.status(401);
      throw new Error('Not authorized, token failed');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token');
  }
};

export { protect };
