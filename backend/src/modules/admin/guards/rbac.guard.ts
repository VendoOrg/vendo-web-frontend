import { Injectable, CanActivate, ExecutionContext, ForbiddenException, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../../prisma/generated/marketplace';

/**
 * RBAC Guard
 * Implements role-based access control for admin endpoints
 */
@Injectable()
export class RbacGuard implements CanActivate {
  private readonly logger = new Logger(RbacGuard.name);

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Get required roles from decorator
    const requiredRoles = this.reflector.get<UserRole[]>('roles', context.getHandler());

    // If no roles are specified, allow access
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Get user from request
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Check if user exists and has required role
    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    if (!requiredRoles.includes(user.role)) {
      this.logger.warn(
        `Unauthorized access attempt: User ${user.id} with role ${user.role} tried to access admin endpoint requiring ${requiredRoles.join(', ')}`,
      );

      throw new ForbiddenException(
        `Access denied. Required roles: ${requiredRoles.join(', ')}, but user has: ${user.role}`,
      );
    }

    // Log access
    this.logger.debug(
      `Access granted for user ${user.id} (${user.role}) to admin endpoint`,
    );

    return true;
  }
}
