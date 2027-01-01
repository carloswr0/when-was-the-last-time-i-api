import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import { ApiException } from "../errors/api.exception.ts";
import { getAuthUserId } from "../utils/auth-user.util.ts";

/** Id of the authenticated user, or a 401 response if the token has none. */
export const CurrentUserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string => {
    const userId = getAuthUserId(context.switchToHttp().getRequest());
    if (!userId) {
      throw new ApiException(401, "Unauthorized: user not authenticated", {
        field: "authorization",
      });
    }
    return userId;
  },
);
