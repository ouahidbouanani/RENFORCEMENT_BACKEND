/**
 * Décorateurs pour la gestion des permissions
 */

import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions_required';

/**
 * Décorateur pour exiger des permissions spécifiques
 * @param requiredMask - Masque de bits des permissions requises
 */
export function RequirePermissions(requiredMask: number) {
  return SetMetadata(PERMISSIONS_KEY, requiredMask);
}

/**
 * Décorateur pour marquer une route comme publique (pas d'authentification)
 */
export const IS_PUBLIC_KEY = 'is_public';

export function Public() {
  return SetMetadata(IS_PUBLIC_KEY, true);
}

/**
 * Décorateur pour les rôles requis
 */
export const ROLES_KEY = 'roles';

export function RequireRoles(...roles: string[]) {
  return SetMetadata(ROLES_KEY, roles);
}
