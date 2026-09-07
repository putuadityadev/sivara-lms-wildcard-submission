import {
  Injectable,
  UnauthorizedException,
  ExecutionContext,
  Logger,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor(private reflector: Reflector) {
    super();
    this.logger.log('JwtAuthGuard initialized');
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    this.logger.debug(`canActivate called - isPublic: ${isPublic}`);

    // If public, skip authentication
    if (isPublic) {
      this.logger.debug('Route is public, skipping authentication');
      return true;
    }

    this.logger.debug('Calling super.canActivate() to trigger JWT strategy');
    try {
      return super.canActivate(context);
    } catch (error) {
      this.logger.error(`Error in canActivate: ${error.message}`, error.stack);
      throw error;
    }
  }

  handleRequest(err: any, user: any, info: any) {
    this.logger.debug(
      `handleRequest called - err: ${!!err}, user: ${!!user}, info: ${info?.message || 'none'}`,
    );

    if (err || !user) {
      this.logger.error(
        `Authentication failed - err: ${err?.message}, info: ${info?.message}`,
      );
      throw err || new UnauthorizedException('Invalid or expired token');
    }

    this.logger.debug(`Authentication successful for user: ${user.id}`);
    return user;
  }
}
