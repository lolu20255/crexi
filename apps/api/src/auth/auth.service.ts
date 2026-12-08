import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { toPublicUser, type PublicUser } from '../users/public-user.js';
import { UsersService } from '../users/users.service.js';
import type { LoginDto } from './dto/login.dto.js';

export const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password';
const DUMMY_HASH = '$2b$10$orQL1VUuLt7I3leounYZwu.F96UDKCkasr3FmgzKXlXPutbo6C4HO'; // Compared when the email is unknown, so both failures take as long.

export interface JwtPayload {
  sub: number;
}

export interface LoginResult {
  accessToken: string;
  user: PublicUser;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async login({ email, password }: LoginDto): Promise<LoginResult> {
    const user = await this.usersService.findByEmail(email);
    const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !passwordMatches) throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    const payload: JwtPayload = { sub: user.id };
    const accessToken = await this.jwtService.signAsync(payload);
    return { accessToken, user: toPublicUser(user) };
  }
}
