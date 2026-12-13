import jwt, { type SignOptions } from "jsonwebtoken";
import { requireEnv } from "../config/env.js";

/** What the API puts in its tokens. */
export interface TokenPayload {
  uid: string;
}

/**
 * Signs a JWT token with the provided payload.
 * @returns Signed JWT token string
 */
const signToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, requireEnv("JWT_SECRET"), {
    // The types only accept literal durations such as "30d"; jsonwebtoken checks the value when it signs.
    expiresIn: (process.env.JWT_EXPIRE || '30d') as SignOptions["expiresIn"],
  });
};

/**
 * Verifies a JWT token and returns the decoded payload.
 * @throws {Error} If the token is invalid or expired, or does not carry a user id
 */
const verifyToken = (token: string): TokenPayload => {
  const decoded = jwt.verify(token, requireEnv("JWT_SECRET"));
  // Without a uid, the lookup by uid would match any user.
  if (typeof decoded === "string" || typeof decoded.uid !== "string") {
    throw new Error("Token does not contain a user id");
  }
  return { uid: decoded.uid };
};

export {
  signToken,
  verifyToken,
};
