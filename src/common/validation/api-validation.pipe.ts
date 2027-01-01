import { ValidationPipe, type ValidationError } from "@nestjs/common";
import { ErrorCode } from "../constants/error-codes.ts";
import { ApiException } from "../errors/api.exception.ts";

/** Reports the first invalid field only, which is what the UI expects. */
function firstErrorToException(errors: ValidationError[]): ApiException {
  const error = errors[0];
  const message = Object.values(error?.constraints ?? {})[0];
  return new ApiException(400, message ?? "Invalid request", {
    code: ErrorCode.VALIDATION_ERROR,
    field: error?.property ?? "general",
  });
}

export function createApiValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    transform: true,
    whitelist: true,
    stopAtFirstError: true,
    exceptionFactory: firstErrorToException,
  });
}
