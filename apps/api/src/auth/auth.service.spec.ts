import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

jest.mock('bcryptjs', () => ({ hash: jest.fn(), compare: jest.fn() }));

const hashMock = bcrypt.hash as unknown as jest.Mock;
const compareMock = bcrypt.compare as unknown as jest.Mock;

describe('AuthService', () => {
  let service: AuthService;

  const prisma = {
    user: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
  };

  const jwt = { signAsync: jest.fn() };

  const user = {
    id: 'user-1',
    name: 'Damindi',
    email: 'damindi@test.com',
    password: 'hashed-password',
    createdAt: new Date('2026-12-01'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    jwt.signAsync.mockResolvedValue('signed-token');

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  describe('register', () => {
    it('rejects an email that is already registered', async () => {
      prisma.user.findUnique.mockResolvedValue(user);

      await expect(
        service.register({
          name: 'Damindi',
          email: 'damindi@test.com',
          password: 'password123',
        }),
      ).rejects.toThrow(ConflictException);
      expect(prisma.user.create).not.toHaveBeenCalled();
    });

    it('hashes the password, normalises the email and returns a token', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      hashMock.mockResolvedValue('hashed-password');
      prisma.user.create.mockResolvedValue(user);

      const result = await service.register({
        name: ' Damindi ',
        email: 'Damindi@Test.com',
        password: 'password123',
      });

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'damindi@test.com' },
      });
      expect(hashMock).toHaveBeenCalledWith('password123', 10);
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          name: 'Damindi',
          email: 'damindi@test.com',
          password: 'hashed-password',
        },
      });
      expect(result.accessToken).toBe('signed-token');
      expect(result.user).toMatchObject({
        id: 'user-1',
        email: 'damindi@test.com',
      });
      expect(result.user).not.toHaveProperty('password');
    });
  });

  describe('login', () => {
    it('rejects an unknown email', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login({ email: 'nobody@test.com', password: 'password123' }),
      ).rejects.toThrow(UnauthorizedException);
      expect(compareMock).not.toHaveBeenCalled();
    });

    it('rejects a wrong password', async () => {
      prisma.user.findUnique.mockResolvedValue(user);
      compareMock.mockResolvedValue(false);

      await expect(
        service.login({ email: 'damindi@test.com', password: 'wrong-password' }),
      ).rejects.toThrow(UnauthorizedException);
      expect(jwt.signAsync).not.toHaveBeenCalled();
    });

    it('returns a token for valid credentials', async () => {
      prisma.user.findUnique.mockResolvedValue(user);
      compareMock.mockResolvedValue(true);

      const result = await service.login({
        email: 'damindi@test.com',
        password: 'password123',
      });

      expect(jwt.signAsync).toHaveBeenCalledWith({
        sub: 'user-1',
        email: 'damindi@test.com',
      });
      expect(result.accessToken).toBe('signed-token');
      expect(result.user).not.toHaveProperty('password');
    });
  });

  describe('me', () => {
    it('returns the user profile', async () => {
      const profile = { id: 'user-1', name: 'Damindi', email: 'damindi@test.com' };
      prisma.user.findUnique.mockResolvedValue(profile);

      await expect(service.me('user-1')).resolves.toEqual(profile);
    });

    it('rejects when the user no longer exists', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.me('missing')).rejects.toThrow(UnauthorizedException);
    });
  });
  

    describe('changePassword', () => {
    const dto = { currentPassword: 'old-password', newPassword: 'new-password1' };

    it('rejects when the user no longer exists', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.changePassword('missing', dto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('rejects a wrong current password', async () => {
      prisma.user.findUnique.mockResolvedValue(user);
      compareMock.mockResolvedValue(false);

      await expect(service.changePassword('user-1', dto)).rejects.toThrow(
        BadRequestException,
      );
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('rejects a new password that is the same as the current one', async () => {
      prisma.user.findUnique.mockResolvedValue(user);
      compareMock.mockResolvedValue(true);

      await expect(
        service.changePassword('user-1', {
          currentPassword: 'same-password1',
          newPassword: 'same-password1',
        }),
      ).rejects.toThrow(BadRequestException);
      expect(hashMock).not.toHaveBeenCalled();
    });

    it('hashes and saves the new password', async () => {
      prisma.user.findUnique.mockResolvedValue(user);
      compareMock.mockResolvedValue(true);
      hashMock.mockResolvedValue('new-hash');
      prisma.user.update.mockResolvedValue(user);

      const result = await service.changePassword('user-1', dto);

      expect(hashMock).toHaveBeenCalledWith('new-password1', 10);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { password: 'new-hash' },
      });
      expect(result).toEqual({ message: 'Password changed successfully' });
    });
  });
});