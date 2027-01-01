import {
  Catch,
  HttpException,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from "@nestjs/common";
import type { Response } from "express";
import {
  ApiException,
  INTERNAL_ERROR_MESSAGE,
} from "../errors/api.exception.ts";
import type { StandardApiResponse } from "../types/api-response.types.ts";

/** Errors from Express middleware, such as a body over the size limit, carry a 4xx `statusCode`. */
function isClientHttpError(
  error: unknown,
): error is Error & { statusCode: number } {
  if (!(error instanceof Error) || !("statusCode" in error)) return false;
  const { statusCode } = error;
  return typeof statusCode === "number" && statusCode >= 400 && statusCode < 500;
}

function toApiException(exception: unknown): ApiException {
  if (exception instanceof ApiException) return exception;
  if (exception instanceof HttpException) {
    return new ApiException(exception.getStatus(), exception.message);
  }
  if (isClientHttpError(exception)) {
    return new ApiException(exception.statusCode, exception.message);
  }
  return new ApiException(500, INTERNAL_ERROR_MESSAGE);
}

/** Sends every error in the standard response shape and hides the details of unexpected ones. */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const apiException = toApiException(exception);
    const status = apiException.getStatus();

    if (status >= 500) {
      this.logger.error(
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const body: StandardApiResponse<null> = {
      success: false,
      message: apiException.message,
      data: null,
      error: apiException.error,
      meta: apiException.meta,
    };
    host.switchToHttp().getResponse<Response>().status(status).json(body);
  }
}
