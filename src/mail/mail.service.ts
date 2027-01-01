import { Injectable } from "@nestjs/common";
import nodemailer from "nodemailer";
import ENVIRONTMENT from "../config/environment.config.ts";

export type Mail = { to: string; subject: string; html: string };

@Injectable()
export class MailService {
  private readonly transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: ENVIRONTMENT.MAIL_EMAIL,
      pass: ENVIRONTMENT.MAIL_PASSWORD,
    },
  });

  async send(mail: Mail): Promise<void> {
    await this.transporter.sendMail({ from: ENVIRONTMENT.MAIL_EMAIL, ...mail });
  }
}
