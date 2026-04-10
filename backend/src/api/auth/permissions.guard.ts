import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from './permissions.decorator';
import { hasPermissions } from '../../domain/auth/permissions';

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
