import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { UserRole } from "../config/permissions";

export interface AuthTokenPayload {
  sub: string;
  role: UserRole;
  tokenVersion: number;
}

export function signAuthToken(payload: AuthTokenPayload): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;

  if (
    typeof decoded.sub !== "string" ||
    typeof decoded.role !== "string" ||
    typeof decoded.tokenVersion !== "number"
  ) {
    throw new Error("Invalid token payload");
  }

  return {
    sub: decoded.sub,
    role: decoded.role as UserRole,
    tokenVersion: decoded.tokenVersion,
  };
}
