import { Permission, type Collaborator } from '#lib/dto/accessControl.js';
import { UserRole } from '#lib/dto/jwt.js';

/**
 * The permission a user effectively has on a resource, given its collaborators.
 * Owners stay owners, admins count as Manage (the backend lets them pass every
 * Manage check, collaborator or not), and anyone else gets their own entry or Edit.
 */
export function getEffectivePermission(
  collaborators: Collaborator[] | null | undefined,
  user: { id: number; role: UserRole }
): Permission {
  const own = collaborators?.find((c) => c.userId === user.id)?.permission;
  if (own === Permission.Owner) return Permission.Owner;
  if (user.role === UserRole.Admin) return Permission.Manage;
  return own ?? Permission.Edit;
}

/** Whether this permission may add, change and remove collaborators. */
export function canManageCollaborators(permission: Permission): boolean {
  return permission === Permission.Manage || permission === Permission.Owner;
}
