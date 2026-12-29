import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import type { Request } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import ENVIRONTMENT from "../config/environment.config.ts";
import { ErrorCode } from "../common/constants/error-codes.ts";
import {
  ApiException,
  INTERNAL_ERROR_MESSAGE,
} from "../common/errors/api.exception.ts";
import type { AuthenticatedRequest } from "../common/utils/auth-user.util.ts";

function verifyToken(token: string, secret: string): JwtPayload {
  try {
    const payload = jwt.verify(token, secret);
    if (typeof payload !== "string") return payload;
  } catch {
    // Expired and malformed tokens get the same response
  }
  throw new ApiException(403, "Invalid token", {
    code: ErrorCode.TOKEN_INVALID,
    field: "authorization",
  });
}

/** Requires a valid `Authorization: Bearer <token>` header and sets `req.user`. */
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const secret = ENVIRONTMENT.JWT_SECRET_KEY;
    if (!secret) {
      throw new ApiException(500, INTERNAL_ERROR_MESSAGE);
    }

    const req = context.switchToHttp().getRequest<Request>();
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      throw new ApiException(401, "No token provided", {
        field: "authorization",
      });
    }

    (req as AuthenticatedRequest).user = verifyToken(token, secret);
    return true;
  }
}
