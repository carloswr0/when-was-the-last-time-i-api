import type { Request } from "express";
import type { JwtPayload } from "jsonwebtoken";

/** Request after `AuthGuard` has verified its token. */
export type AuthenticatedRequest = Request & { user: JwtPayload };

/** Id of the authenticated user. Tokens sent by email are signed without one. */
export function getAuthUserId(req: Request): string | undefined {
  const id: unknown = (req as Partial<AuthenticatedRequest>).user?.id;
  return typeof id === "string" ? id : undefined;
}
