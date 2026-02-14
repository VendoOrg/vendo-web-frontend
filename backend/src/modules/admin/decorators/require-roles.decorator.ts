import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../../prisma/generated/marketplace';

/**
 * RequireRoles Decorator
 * Specifies which roles are allowed to access a controller method
 * 
 * Usage:
 * @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
 * @Get('listings/pending')
 * async getPendingListings() { ... }
 */
export const RequireRoles = (...roles: UserRole[]) => SetMetadata('roles', roles);
