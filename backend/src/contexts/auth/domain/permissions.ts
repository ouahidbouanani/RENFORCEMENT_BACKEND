/**
 * Domain - Auth Context
 * Permissions et rôles
 */

export enum Permission {
  SUBMISSIONS_READ = 1 << 0,
  SUBMISSIONS_WRITE = 1 << 1,
}

export const DEFAULT_USER_PERMISSIONS = Permission.SUBMISSIONS_READ;

export const DEFAULT_ADMIN_PERMISSIONS = Permission.SUBMISSIONS_READ | Permission.SUBMISSIONS_WRITE;

/**
 * Vérifie si un utilisateur a les permissions requises
 * @param userMask - Masque de permissions de l'utilisateur
 * @param requiredMask - Masque de permissions requises
 * @returns true si l'utilisateur a toutes les permissions requises
 */
export function hasPermissions(userMask: number, requiredMask: number): boolean {
  return (userMask & requiredMask) === requiredMask;
}
