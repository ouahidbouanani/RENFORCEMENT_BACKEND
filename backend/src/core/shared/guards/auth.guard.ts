/**
 * Guards pour la sécurité et l'authentification
 */

import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { PERMISSIONS_KEY } from './permissions.decorator';
import { IS_PUBLIC_KEY } from './permissions.decorator';
import { hasPermissions } from '../../auth/domain/permissions';

/**
 * Guard pour valider le JWT et l'authentification
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }
}

/**
 * Guard pour valider les permissions
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const requiredMask = this.reflector.getAllAndOverride<number | undefined>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredMask) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user as { permissions?: unknown } | undefined;
    const mask = typeof user?.permissions === 'number' ? user.permissions : 0;

    return hasPermissions(mask, requiredMask);
  }
}
