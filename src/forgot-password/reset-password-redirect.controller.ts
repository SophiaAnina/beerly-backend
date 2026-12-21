import { BadRequestException, Controller, Get, Header, Query } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// Reset tokens are JWTs, so this charset is enough and keeps the HTML below injection-safe
const TOKEN_PATTERN = /^[\w-]+\.[\w-]+\.[\w-]+$/;

// Mail apps only make http(s) links clickable, so the email links to this page,
// which forwards the phone to the app's reset-password screen via its deep link.
@Controller('reset-password')
export class ResetPasswordRedirectController {
  constructor(private readonly configService: ConfigService) { }

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Referrer-Policy', 'no-referrer')
  @Header('Cache-Control', 'no-store')
  openApp(@Query('token') token?: string) {
    if (!token || !TOKEN_PATTERN.test(token)) {
      throw new BadRequestException('Invalid reset token');
    }

    const appLink = this.configService.get<string>('APP_RESET_PASSWORD_LINK', 'frontend://reset-password');
    const separator = appLink.includes('?') ? '&' : '?';
    const link = `${appLink}${separator}token=${encodeURIComponent(token)}`;
    const safeLink = link.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const scriptLink = JSON.stringify(link).replace(/</g, '\\u003c');

    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Reset your Beerly password</title>
  </head>
  <body style="font-family: Arial, sans-serif; text-align: center; padding: 48px 24px;">
    <h2>Reset your Beerly password</h2>
    <p>Opening the Beerly app&hellip;</p>
    <p>
      <a href="${safeLink}"
         style="display: inline-block; padding: 14px 28px; background: #596CFF; color: #fff; text-decoration: none; border-radius: 40px; font-weight: bold;">
        Open Beerly
      </a>
    </p>
    <p style="color: #666;">If nothing happens, make sure the Beerly app is installed on this device.</p>
    <script>window.location.href = ${scriptLink};</script>
  </body>
</html>`;
  }
}
