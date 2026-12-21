import { BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ForgotPasswordService } from './forgot-password.service';

describe('ForgotPasswordService', () => {
  const user: any = { user_id: 'u1', email: 'a@b.com', name: 'A', reset_password_key: null, hashed_password: 'old' };
  let repo: { findOneBy: jest.Mock; save: jest.Mock };
  let mail: { sendPasswordResetEmail: jest.Mock };
  let service: ForgotPasswordService;

  beforeEach(() => {
    user.reset_password_key = null;
    user.hashed_password = 'old';
    repo = { findOneBy: jest.fn().mockResolvedValue(user), save: jest.fn() };
    mail = { sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined) };
    service = new ForgotPasswordService(
      repo as any,
      new JwtService({ secret: 'test' }),
      { getOrThrow: () => 'secret' } as any,
      mail as any,
    );
  });

  it('does not reveal unknown emails', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.requestReset('x@y.com')).resolves.toHaveProperty('message');
    expect(mail.sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it('resets the password once with a valid token', async () => {
    await service.requestReset('A@B.com');
    const token = mail.sendPasswordResetEmail.mock.calls[0][2];

    await service.resetPassword(token, 'newpassword1');
    expect(user.hashed_password).not.toBe('old');
    expect(user.reset_password_key).toBeNull();

    await expect(service.resetPassword(token, 'another-pass1')).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects an invalid token', async () => {
    await expect(service.resetPassword('garbage', 'newpassword1')).rejects.toBeInstanceOf(BadRequestException);
  });
});
