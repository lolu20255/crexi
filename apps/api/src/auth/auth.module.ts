import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

const ACCESS_TOKEN_TTL = '1d'; // No refresh tokens in the MVP: the client signs in again after a day.

@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      global: true, // JwtAuthGuard is used by the users and favorites modules too.
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: ACCESS_TOKEN_TTL },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
