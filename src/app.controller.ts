import { All, Controller, HttpCode, UseGuards } from "@nestjs/common";
import { AuthGuard } from "./auth/auth.guard.ts";
import { ResponseMessage } from "./common/decorators/response-message.decorator.ts";
import type { AuthenticatedRequest } from "./common/utils/auth-user.util.ts";

@Controller()
export class AppController {
  @All("test")
  @HttpCode(200)
  @UseGuards(AuthGuard)
  @ResponseMessage(
    (req) =>
      `Auth token is valid and active, also the test endpoint is working! ${(req as AuthenticatedRequest).user.name ?? "Guest"}`,
  )
  test(): void {}
}
