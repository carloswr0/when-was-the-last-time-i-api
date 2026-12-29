import { Injectable } from "@nestjs/common";
import jwt, { type JwtPayload } from "jsonwebtoken";
import bcrypt from "bcrypt";
import ENVIRONTMENT from "../config/environment.config.ts";
import {
  ApiException,
  INTERNAL_ERROR_MESSAGE,
} from "../common/errors/api.exception.ts";
import { documentId } from "../common/utils/document-id.util.ts";
import {
  USER_NAME_MAX_LENGTH,
  USER_NAME_MIN_LENGTH,
  USER_PASSWORD_MIN_LENGTH,
  USER_PASSWORD_MAX_LENGTH,
} from "../database/models/User.ts";
import { UserRepository } from "../database/repositories/user.repository.ts";
import { MailService } from "../mail/mail.service.ts";

function jwtSecret(): string {
  const key = ENVIRONTMENT.JWT_SECRET_KEY;
  if (!key) {
    throw new ApiException(500, "JWT secret is not configured");
  }
  return key;
}

function singleQueryParam(
  value: string | string[] | undefined,
): string | undefined {
  if (value === undefined) return undefined;
  return Array.isArray(value) ? value[0] : value;
}

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type LoginInput = { email: string; password: string };

export type VerifyEmailInput = { verify_email_token: string | string[] | undefined };

export type ResetPasswordRequestInput = { email: string };

export type ResetPasswordInput = {
  reset_password_token: string | string[] | undefined;
  password: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly mailService: MailService,
  ) {}

  async register({ name, email, password }: RegisterInput) {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail || !password) {
      throw new ApiException(400, "Name, email and password are required");
    }

    if (trimmedName.length > USER_NAME_MAX_LENGTH) {
      throw new ApiException(400, `Name cannot exceed ${USER_NAME_MAX_LENGTH} characters`);
    }

    if (trimmedName.length < USER_NAME_MIN_LENGTH) {
      throw new ApiException(400, `Name must be at least ${USER_NAME_MIN_LENGTH} characters`);
    }

    if (password.length < USER_PASSWORD_MIN_LENGTH) {
      throw new ApiException(400, `Password must be at least ${USER_PASSWORD_MIN_LENGTH} characters`);
    }

    if (password.length > USER_PASSWORD_MAX_LENGTH) {
      throw new ApiException(400, `Password cannot exceed ${USER_PASSWORD_MAX_LENGTH} characters`);
    }

    const emailAlreadyInUse = await this.userRepository.findByEmail(trimmedEmail);

    if (emailAlreadyInUse) {
      throw new ApiException(400, "Email already exists");
    }
    const verify_email_token = jwt.sign(
      { email: trimmedEmail, name: trimmedName },
      jwtSecret(),
      {
        expiresIn: "24h",
      },
    );

    await this.sendVerificationEmail(trimmedEmail, trimmedName, verify_email_token);
    await this.userRepository.create({
      name: trimmedName,
      email: trimmedEmail,
      password,
    });
  }

  async login({ email, password }: LoginInput) {
    const user = await this.userRepository.findByEmailWithPassword(email);
    if (!user) {
      throw new ApiException(404, "User not found");
    }

    const storedHash = user.password;
    if (typeof storedHash !== "string") {
      throw new ApiException(401, "Invalid credentials");
    }

    if (!user.isVerified) {
      throw new ApiException(401, "Email not verified, please confirm your registration by clicking the link in your email inbox");
    }

    const isSamePassword = await bcrypt.compare(password, storedHash);
    if (!isSamePassword) {
      throw new ApiException(401, "Invalid credentials");
    }

    const auth_token = jwt.sign(
      {
        email: user.email,
        name: user.name,
        id: documentId(user),
        email_verified: user.isVerified,
        created_at: user.createdAt,
      },
      jwtSecret(),
      { expiresIn: "7d" },
    );

    return auth_token;
  }

  private async sendVerificationEmail(
    email: string,
    name: string,
    verify_email_token: string,
  ) {
    await this.mailService.send({
      to: email,
      subject: "[Proyecto de ExpressNodeMongo] Verificacion de email",
      html: `
          <h1>Hola ${name}, bienvenido a nuestro proyecto de Express, Node y MongoDB</h1>
          <p>Gracias por registrarte en nuestro proyecto. Estamos emocionados de tenerte como parte de nuestra comunidad.</p>
          <p>Si tienes alguna pregunta o necesitas ayuda, no dudes en contactarnos.</p>
          <p><a href="${ENVIRONTMENT.URL_FRONTEND}/verify-email?verify_email_token=${verify_email_token}">Click here to verify your email</a></p>
          <p>¡Disfruta de tu experiencia con nuestro proyecto!</p>
        `,
    });
  }

  async verifyEmail({ verify_email_token }: VerifyEmailInput) {
    const token = singleQueryParam(verify_email_token);
    if (!token) {
      throw new ApiException(400, "Verification token is required");
    }

    let decoded: JwtPayload;

    try {
      decoded = jwt.verify(token, jwtSecret()) as JwtPayload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        const raw = jwt.decode(token);
        if (
          raw &&
          typeof raw === "object" &&
          "email" in raw &&
          "name" in raw &&
          typeof (raw as JwtPayload).email === "string" &&
          typeof (raw as JwtPayload).name === "string"
        ) {
          const { email, name } = raw as JwtPayload & {
            email: string;
            name: string;
          };
          await this.sendVerificationEmail(email, name, token);
        }
        throw new ApiException(400, "Verification token has expired");
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new ApiException(400, "Invalid verification token");
      }
      throw new ApiException(500, INTERNAL_ERROR_MESSAGE);
    }

    const email = decoded.email;
    if (typeof email !== "string") {
      throw new ApiException(400, "Invalid verification token");
    }

    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      throw new ApiException(404, "User not found");
    }

    if (user.isVerified) {
      throw new ApiException(400, "Email already verified");
    }

    await this.userRepository.update(documentId(user), { isVerified: true });
  }

  async resetPasswordRequest({ email }: ResetPasswordRequestInput) {
    if (!email) {
      throw new ApiException(400, "Email is required");
    }
    try {
      const user = await this.userRepository.findByEmail(email);
      if (!user) {
        throw new ApiException(404, "User not found");
      }

      const reset_password_token = jwt.sign({ email }, jwtSecret(), {
        expiresIn: "1d",
      });

      await this.mailService.send({
        to: email,
        subject: "Reset Password",
        html: `
            <h1> Reset Password</h1>
            <p>You have requested to reset your password. Click the link below to do so</p>
            <a href="${ENVIRONTMENT.URL_FRONTEND + `/reset-password?reset_password_token=${reset_password_token}`}">Click here to reset</a>
            <span>If you did not request this, please ignore this email.</span>
          `,
      });
    } catch (error) {
      if (error instanceof ApiException) {
        throw error;
      }
      const msg =
        error instanceof Error ? error.message : "Unknown error";
      throw new ApiException(500, "Error sending reset password email: " + msg);
    }
  }

  async resetPassword({
    reset_password_token,
    password,
  }: ResetPasswordInput) {
    const token = singleQueryParam(reset_password_token);
    if (!token || !password) {
      throw new ApiException(400, "All fields are required");
    }
    try {
      const payload = jwt.verify(token, jwtSecret()) as JwtPayload;
      const email = payload.email;
      if (typeof email !== "string") {
        throw new ApiException(400, "Invalid password reset token");
      }
      const user = await this.userRepository.findByEmail(email);
      if (!user) {
        throw new ApiException(404, "User not found");
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      await this.userRepository.update(documentId(user), {
        password: hashedPassword,
      });
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new ApiException(400, "Invalid password reset token");
      } else if (error instanceof jwt.TokenExpiredError) {
        throw new ApiException(400, "Password reset token has expired");
      }
      throw error;
    }
  }
}
