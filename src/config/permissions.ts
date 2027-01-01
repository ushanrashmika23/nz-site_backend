export const USER_ROLES = ["SUPER_ADMIN", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const PERMISSIONS = {
  INQUIRIES_READ: "inquiries:read",
  INQUIRIES_WRITE: "inquiries:write",
  INQUIRIES_DELETE: "inquiries:delete",
  CONTACTS_READ: "contacts:read",
  CONTACTS_WRITE: "contacts:write",
  STORAGE_READ: "storage:read",
  STORAGE_WRITE: "storage:write",
  STORAGE_DELETE: "storage:delete",
} as const;

export const ALL_PERMISSIONS = Object.values(PERMISSIONS);
export type Permission = (typeof ALL_PERMISSIONS)[number];

export function parsePermissions(raw: string): Permission[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const allowed = new Set<string>(ALL_PERMISSIONS);
    return parsed.filter(
      (item): item is Permission => typeof item === "string" && allowed.has(item)
    );
  } catch {
    return [];
  }
}

export function serializePermissions(permissions: Permission[]): string {
  return JSON.stringify(Array.from(new Set(permissions)));
}

export function hasEffectivePermission(
  role: string,
  userPermissions: string[],
  required: Permission
): boolean {
  if (role === "SUPER_ADMIN") return true;
  return userPermissions.includes(required);
}
