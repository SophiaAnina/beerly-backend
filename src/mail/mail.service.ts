import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter | null;
  private readonly from: string;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('SMTP_HOST');
    const port = Number(this.configService.get<string>('SMTP_PORT')) || 587;
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');

    this.from = this.configService.get<string>('MAIL_FROM') || 'Beerly <no-reply@beerly.local>';
    this.transporter = host
      ? createTransport({
          host,
          port,
          secure: port === 465,
          connectionTimeout: 10_000,
          greetingTimeout: 10_000,
          socketTimeout: 15_000,
          auth: user && pass ? { user, pass } : undefined,
        })
      : null;

    if (!this.transporter) {
      this.logger.warn('SMTP_HOST is not set: emails will be logged instead of sent');
    }
  }

  async sendVerificationEmail(to: string, name: string, link: string) {
    const subject = 'Verify your Beerly email';
    const text = `Hi ${name},\n\nPlease verify your email by opening this link (valid for 15 minutes):\n${link}\n`;
    const html = `<p>Hi ${escapeHtml(name)},</p><p>Please verify your email by clicking the link below (valid for 15 minutes):</p><p><a href="${escapeHtml(link)}">Verify my email</a></p>`;

    if (!this.transporter) {
      this.logger.log(`Verification link for ${to}: ${link}`);
      return;
    }

    try {
      await this.transporter.sendMail({ from: this.from, to, subject, text, html });
    } catch (error) {
      // The user can request a new link via resend-verification
      this.logger.error(`Failed to send verification email to ${to}`, error instanceof Error ? error.stack : String(error));
    }
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
