import { SetMetadata } from "@nestjs/common";
import type { Request } from "express";

export const RESPONSE_MESSAGE_KEY = "responseMessage";

export type ResponseMessageSource = string | ((req: Request) => string);

/** Sets `message` in the success response of a route. */
export const ResponseMessage = (message: ResponseMessageSource) =>
  SetMetadata(RESPONSE_MESSAGE_KEY, message);
