export enum Permission {
  SUBMISSIONS_READ = 1 << 0,
  SUBMISSIONS_WRITE = 1 << 1,
}

export const DEFAULT_USER_PERMISSIONS = Permission.SUBMISSIONS_READ;

export const DEFAULT_ADMIN_PERMISSIONS =
  Permission.SUBMISSIONS_READ | Permission.SUBMISSIONS_WRITE;

export function hasPermissions(userMask: number, requiredMask: number) {
  return (userMask & requiredMask) === requiredMask;
}
