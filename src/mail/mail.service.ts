import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

@Injectable()
export class MailService {
  constructor(private readonly configService: ConfigService) { }

  private async send(to: string, subject: string, html: string) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.configService.getOrThrow<string>('RESEND_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: this.configService.get<string>('MAIL_FROM') || 'Beerly <onboarding@resend.dev>',
        to: [to],
        subject,
        html,
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`Resend API error ${response.status}: ${await response.text()}`);
    }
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

    await this.send(to, 'Verify your Beerly email', html);
  }
}
