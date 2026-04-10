import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions_required';

export function RequirePermissions(requiredMask: number) {
  return SetMetadata(PERMISSIONS_KEY, requiredMask);
}
