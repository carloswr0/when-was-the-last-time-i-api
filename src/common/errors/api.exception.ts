import { HttpException } from "@nestjs/common";
import { ErrorCode } from "../constants/error-codes.ts";
import type { ApiErrorBody } from "../types/api-response.types.ts";

export const INTERNAL_ERROR_MESSAGE = "Internal server error";

export type ApiExceptionOptions = {
  /** Defaults to the code that matches the HTTP status. */
  code?: ErrorCode;
  /** Field the error refers to. Defaults to `general`. */
  field?: string;
  /** Message for `error.details`, when it differs from the main message. */
  detail?: string;
  meta?: Record<string, unknown>;
};

export function httpStatusToErrorCode(status: number): ErrorCode {
  switch (status) {
    case 400:
      return ErrorCode.BAD_REQUEST;
    case 401:
      return ErrorCode.UNAUTHORIZED;
    case 403:
      return ErrorCode.FORBIDDEN;
    case 404:
      return ErrorCode.NOT_FOUND;
    case 409:
      return ErrorCode.CONFLICT;
    case 413:
      return ErrorCode.PAYLOAD_TOO_LARGE;
    case 415:
      return ErrorCode.UNSUPPORTED_MEDIA_TYPE;
    case 429:
      return ErrorCode.TOO_MANY_REQUESTS;
    case 503:
      return ErrorCode.SERVICE_UNAVAILABLE;
    default:
      return status >= 400 && status < 500
        ? ErrorCode.BAD_REQUEST
        : ErrorCode.INTERNAL_SERVER_ERROR;
  }
}

/** Expected failure. `ApiExceptionFilter` turns it into the standard error response. */
export class ApiException extends HttpException {
  readonly error: ApiErrorBody;
  readonly meta: Record<string, unknown>;

  constructor(
    status: number,
    message: string,
    options: ApiExceptionOptions = {},
  ) {
    super(message, status);
    this.error = {
      code: options.code ?? httpStatusToErrorCode(status),
      details: [
        {
          field: options.field ?? "general",
          message: options.detail ?? message,
        },
      ],
    };
    this.meta = options.meta ?? {};
  }
}
