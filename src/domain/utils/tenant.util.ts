import { type User, UserRole } from '../entities/user.entity';
import { ForbiddenError } from '../errors/domain.error';

/**
 * Resolve the effective building_id filter for a user.
 * - SUPER_ADMIN can query any building (or all buildings when omitted).
 * - Non-SUPER_ADMIN users are always restricted to their own building_id.
 */
export function resolveBuildingScope(
  user?: Pick<User, 'role' | 'building_id'> | null,
  requestedBuildingId?: string,
): string | undefined {
  if (!user) return requestedBuildingId;

  if (user.role === UserRole.SUPER_ADMIN) {
    return requestedBuildingId;
  }

  if (requestedBuildingId && requestedBuildingId !== user.building_id) {
    throw new ForbiddenError(
      'Access denied: cannot access resources from another building',
    );
  }

  return user.building_id ?? undefined;
}

/**
 * Assert that a resource belongs to the user's building (unless SUPER_ADMIN).
 */
export function assertSameBuilding(
  user: Pick<User, 'role' | 'building_id'> | null | undefined,
  resourceBuildingId: string | null | undefined,
): void {
  if (!user || user.role === UserRole.SUPER_ADMIN) return;
  if (resourceBuildingId && resourceBuildingId !== user.building_id) {
    throw new ForbiddenError(
      'Access denied: resource belongs to another building',
    );
  }
}
