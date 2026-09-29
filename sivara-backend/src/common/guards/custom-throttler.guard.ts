import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * CustomThrottlerGuard
 *
 * Enhances default IP-based rate limiting:
 * 1. For authenticated requests, tracks per user ID or token signature.
 *    This ensures that 800 students sharing the same school NAT / lab Wi-Fi IP
 *    do not exhaust each other's rate limit quota.
 * 2. For unauthenticated requests, tracks by client IP (leveraging trust proxy).
 */
@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    // 1. Authenticated user ID (highest priority)
    if (req.user?.id) {
      return `usr_${req.user.id}`;
    }

    // 2. Bearer token signature if user object not yet attached by route guard
    const authHeader = req.headers?.authorization;
    if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      // Use the last 24 characters of the token as unique session tracker
      const token = authHeader.slice(7).trim();
      if (token.length > 10) {
        return `tok_${token.slice(-24)}`;
      }
    }

    // 3. Fallback to client IP (supports X-Forwarded-For via Express trust proxy)
    if (req.ips && Array.isArray(req.ips) && req.ips.length > 0) {
      return `ip_${req.ips[0]}`;
    }

    return `ip_${req.ip || 'unknown'}`;
  }
}
