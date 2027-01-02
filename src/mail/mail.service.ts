import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Handlebars from 'handlebars';
import { readFileSync } from 'fs';
import { join } from 'path';

// Templates are copied next to the compiled code via the "assets" entry in nest-cli.json
const loadTemplate = (name: string) =>
  Handlebars.compile(readFileSync(join(__dirname, 'templates', `${name}.html`), 'utf8'));

@Injectable()
export class MailService {
  private readonly templates = new Map<string, HandlebarsTemplateDelegate>();

  constructor(private readonly configService: ConfigService) { }

  private render(name: string, context: Record<string, unknown>): string {
    let template = this.templates.get(name);
    if (!template) {
      template = loadTemplate(name);
      this.templates.set(name, template);
    }
    // Handlebars HTML-escapes every {{value}}
    return template(context);
  }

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

  renderVerificationResultPage(success: boolean, title: string, message: string): string {
    return this.render('verify-result', { status: success ? 'success' : 'error', title, message });
  }

  async sendVerificationEmail(to: string, name: string, token: string) {
    const appUrl = this.configService.get<string>('APP_URL', 'http://localhost:3000');
    const link = `${appUrl}/users/verify-email?token=${encodeURIComponent(token)}`;

    await this.send(to, 'Verify your Beerly email', this.render('verify-email', { name, link }));
  }

  async sendPasswordResetEmail(to: string, name: string, token: string) {
    const appUrl = this.configService.get<string>('APP_URL', 'http://localhost:3000');
    const resetUrl = this.configService.get<string>('RESET_PASSWORD_URL') || `${appUrl}/reset-password`;
    const link = `${resetUrl}?token=${encodeURIComponent(token)}`;

    await this.send(to, 'Reset your Beerly password', this.render('reset-password', { name, link }));
  }
}
