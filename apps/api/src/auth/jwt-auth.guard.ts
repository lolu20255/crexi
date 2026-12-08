import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { JwtPayload } from './auth.service.js';

export interface AuthenticatedRequest extends Request {
  userId: number;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractBearerToken(request);
    if (!token) throw new UnauthorizedException();
    request.userId = await this.verifiedUserId(token);
    return true;
  }

  private async verifiedUserId(token: string): Promise<number> {
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      return payload.sub;
    } catch {
      throw new UnauthorizedException(); // Expired, tampered or malformed: all the same 401 to the client.
    }
  }
}

function extractBearerToken(request: Request): string | undefined {
  const [scheme, token] = request.headers.authorization?.split(' ') ?? [];
  return scheme === 'Bearer' ? token : undefined;
}
