import { BadRequestException, Controller, Get, Header, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import Handlebars from 'handlebars';
import { ForgotPasswordService } from './forgot-password.service';

// Handlebars HTML-escapes every {{value}}, and nothing is interpolated into the script.
const renderPage = Handlebars.compile(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Reset your Beerly password</title>
    <style>
      body { font-family: Arial, sans-serif; background: #ddd; margin: 0; padding: 48px 24px; }
      main { max-width: 400px; margin: 0 auto; }
      h2 { text-align: center; }
      label { display: block; font-weight: bold; margin-top: 16px; }
      input { box-sizing: border-box; width: 100%; padding: 12px 20px; margin-top: 8px; border: 1px solid #596CFF; border-radius: 40px; font-size: 16px; }
      button { width: 100%; margin-top: 24px; padding: 16px; background: #596CFF; color: #fff; border: 0; border-radius: 40px; font-weight: bold; font-size: 16px; cursor: pointer; }
      button:disabled { opacity: 0.6; cursor: default; }
      #message { margin-top: 16px; text-align: center; }
      .error { color: #c0392b; }
      .success { color: #1e8449; }
    </style>
  </head>
  <body>
    <main>
      <h2>Reset your Beerly password</h2>
      {{#if valid}}
      <form id="reset-form">
        <input type="hidden" name="token" value="{{token}}">
        <label for="password">New password</label>
        <input id="password" name="password" type="password" minlength="8" maxlength="128" autocomplete="new-password" required>
        <label for="confirm">Confirm password</label>
        <input id="confirm" name="confirm" type="password" minlength="8" maxlength="128" autocomplete="new-password" required>
        <button type="submit">Reset password</button>
      </form>
      <p id="message" role="alert"></p>
      <script>
        const form = document.getElementById('reset-form');
        const message = document.getElementById('message');
        const show = (text, type) => {
          message.textContent = text;
          message.className = type;
        };

        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          const data = new FormData(form);
          if (data.get('password') !== data.get('confirm')) {
            show('Passwords do not match.', 'error');
            return;
          }

          const button = form.querySelector('button');
          button.disabled = true;
          try {
            const response = await fetch('/forgot-password/reset', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ token: data.get('token'), new_password: data.get('password') }),
            });
            const body = await response.json().catch(() => null);
            if (!response.ok) {
              const error = Array.isArray(body && body.message) ? body.message.join(' ') : body && body.message;
              throw new Error(error || 'Could not reset the password.');
            }
            form.hidden = true;
            show('Your password has been reset. You can now log in to the Beerly app.', 'success');
          } catch (error) {
            show(error.message || 'Could not reach the server.', 'error');
            button.disabled = false;
          }
        });
      </script>
      {{else}}
      <p class="error" style="text-align: center;">This reset link is invalid or has expired. Please request a new one from the Beerly app.</p>
      {{/if}}
    </main>
  </body>
</html>`);

@Controller('reset-password')
export class ResetPasswordPageController {
  constructor(private readonly forgotPasswordService: ForgotPasswordService) { }

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Referrer-Policy', 'no-referrer')
  @Header('Cache-Control', 'no-store')
  async showForm(@Res({ passthrough: true }) res: Response, @Query('token') token?: string) {
    try {
      if (!token) {
        throw new BadRequestException();
      }
      await this.forgotPasswordService.verifyResetToken(token);
    } catch {
      res.status(400);
      return renderPage({ valid: false });
    }

    return renderPage({ valid: true, token });
  }
}
