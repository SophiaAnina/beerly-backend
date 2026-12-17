import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

@Injectable()
export class MailService {
  constructor(private readonly configService: ConfigService) { }

  private createTransport() {
    return nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST') || 'smtp.gmail.com',
      port: Number(this.configService.get<string>('SMTP_PORT') || 587),
      secure: false,
      requireTLS: true, // upgrade the connection with STARTTLS
      auth: {
        user: this.configService.getOrThrow<string>('SMTP_USER'),
        pass: this.configService.getOrThrow<string>('SMTP_PASS'),
      },
    });
  }

  async sendVerificationEmail(to: string, name: string, token: string) {
    const appUrl = this.configService.get<string>('APP_URL', 'http://localhost:3000');
    const link = `${appUrl}/users/verify-email?token=${encodeURIComponent(token)}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Welcome to Beerly, ${escapeHtml(name)}!</h2>
        <p>Please confirm your email address to activate your account.</p>
        <p>
          <a href="${link}"
             style="display: inline-block; padding: 12px 24px; background: #f5a623; color: #fff; text-decoration: none; border-radius: 4px;">
            Verify email
          </a>
        </p>
        <p>Or copy this link into your browser:<br><a href="${link}">${link}</a></p>
        <p>This link expires in 24 hours. If you didn't sign up, you can ignore this email.</p>
      </div>`;

    await this.createTransport().sendMail({
      from: this.configService.get<string>('MAIL_FROM') || this.configService.getOrThrow<string>('SMTP_USER'),
      to,
      subject: 'Verify your Beerly email',
      html,
    });
  }

  async sendPasswordResetEmail(to: string, name: string, token: string) {
    const appUrl = this.configService.get<string>('APP_URL', 'http://localhost:3000');
    const resetUrl = this.configService.get<string>('RESET_PASSWORD_URL') || `${appUrl}/reset-password`;
    const link = `${resetUrl}?token=${encodeURIComponent(token)}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Reset your Beerly password</h2>
        <p>Hi ${escapeHtml(name)}, we received a request to reset your password.</p>
        <p>
          <a href="${escapeHtml(link)}"
             style="display: inline-block; padding: 12px 24px; background: #596CFF; color: #fff; text-decoration: none; border-radius: 4px;">
            Reset password
          </a>
        </p>
        <p>This link expires in 1 hour. If you didn't request this, you can ignore this email.</p>
      </div>`;

    await this.createTransport().sendMail({
      from: this.configService.get<string>('MAIL_FROM') || this.configService.getOrThrow<string>('SMTP_USER'),
      to,
      subject: 'Reset your Beerly password',
      html,
    });
  }
}
