import {
  Body,
  Controller,
  HttpCode,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ResponseMessage } from "../common/decorators/response-message.decorator.ts";
import { DatabaseGuard } from "../database/database.guard.ts";
import {
  AuthService,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
  type ResetPasswordRequestInput,
  type VerifyEmailInput,
} from "./auth.service.ts";

@Controller("auth")
@UseGuards(DatabaseGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  @ResponseMessage(
    "User registered successfully. Please check your email to verify your account.",
  )
  async register(@Body() body: RegisterInput): Promise<void> {
    const { name, email, password } = body;
    await this.authService.register({ name, email, password });
  }

  @Post("login")
  @HttpCode(200)
  @ResponseMessage("Login successful")
  async login(@Body() body: LoginInput) {
    const { email, password } = body;
    return { auth_token: await this.authService.login({ email, password }) };
  }

  @Post("verify-email")
  @HttpCode(200)
  @ResponseMessage("Email verified successfully")
  async verifyEmail(
    @Query("verify_email_token")
    verify_email_token: VerifyEmailInput["verify_email_token"],
  ): Promise<void> {
    await this.authService.verifyEmail({ verify_email_token });
  }

  @Post("request-password-reset")
  @HttpCode(200)
  @ResponseMessage(
    "A mail has been sent to your email address with instructions to reset your password",
  )
  async resetPasswordRequest(
    @Body() body: ResetPasswordRequestInput,
  ): Promise<void> {
    await this.authService.resetPasswordRequest({ email: body.email });
  }

  @Post("reset-password")
  @HttpCode(200)
  // The trailing space is part of the existing API message
  @ResponseMessage("Password reset successfully ")
  async resetPassword(
    @Query("reset_password_token")
    reset_password_token: ResetPasswordInput["reset_password_token"],
    @Body() body: Pick<ResetPasswordInput, "password">,
  ): Promise<void> {
    const { password } = body;
    await this.authService.resetPassword({ reset_password_token, password });
  }
}
