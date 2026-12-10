
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, pass: string) {
    const user = await this.usersService.findByUsername(username);

    if (!user) {
      return null;
    }

    const valid = await bcrypt.compare(pass, user.password);

    if (!valid) {
      return null;
    }

    return {
      user_id: user.user_id,
      username: user.username,
      role: user.role,
    };
  }

  async login(user: {
    user_id: number;
    username: string;
    role: string;
  }) {
    const payload = {
      sub: user.user_id,
      username: user.username,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = jwt.sign(
      payload,
      process.env.JWT_REFRESH_TOKEN_SECRET!,
      {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
      } as jwt.SignOptions,
    );

    await this.usersService.setRefreshToken(
      user.user_id,
      refreshToken,
    );

    return {
      accessToken,
      refreshToken,
    };
  }

  async logout(userId: number) {
    await this.usersService.setRefreshToken(userId, null);

    return {
      message: 'Logged out successfully',
    };
  }

  async refreshTokens(refreshToken: string) {
    try {
      const decoded: any = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_TOKEN_SECRET!,
      );

      const found =
        await this.usersService.findByRefreshToken(refreshToken);

      if (!found || found.user_id !== decoded.sub) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const payload = {
        sub: found.user_id,
        username: found.username,
        role: found.role,
      };

      const accessToken = this.jwtService.sign(payload);

      const newRefreshToken = jwt.sign(
        payload,
        process.env.JWT_REFRESH_TOKEN_SECRET!,
        {
          expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
        } as jwt.SignOptions,
      );

      await this.usersService.setRefreshToken(
        found.user_id,
        newRefreshToken,
      );

      return {
        accessToken,
        refreshToken: newRefreshToken,
      };
    } catch {
      throw new UnauthorizedException('Could not refresh tokens');
    }
  }
}
