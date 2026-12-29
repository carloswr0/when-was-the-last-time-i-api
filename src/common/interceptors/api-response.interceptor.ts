import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { map, type Observable } from "rxjs";
import {
  RESPONSE_MESSAGE_KEY,
  type ResponseMessageSource,
} from "../decorators/response-message.decorator.ts";
import type { StandardApiResponse } from "../types/api-response.types.ts";

/** Wraps what a route returns in the standard response shape. */
@Injectable()
export class ApiResponseInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<StandardApiResponse> {
    const source = this.reflector.get<ResponseMessageSource | undefined>(
      RESPONSE_MESSAGE_KEY,
      context.getHandler(),
    );
    const message =
      typeof source === "function"
        ? source(context.switchToHttp().getRequest())
        : source;
    return next.handle().pipe(
      map((data) => ({
        success: true,
        message: message ?? null,
        data: data ?? null,
        error: null,
        meta: {},
      })),
    );
  }
}
