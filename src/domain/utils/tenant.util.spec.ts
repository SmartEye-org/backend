import { UserRole } from '../entities/user.entity';
import { ForbiddenError } from '../errors/domain.error';
import { assertSameBuilding, resolveBuildingScope } from './tenant.util';

describe('tenant.util', () => {
  const superAdmin = { role: UserRole.SUPER_ADMIN, building_id: 'b-1' };
  const admin = { role: UserRole.ADMIN, building_id: 'b-1' };

  describe('resolveBuildingScope', () => {
    it('allows SUPER_ADMIN to query any building or all buildings', () => {
      expect(resolveBuildingScope(superAdmin)).toBeUndefined();
      expect(resolveBuildingScope(superAdmin, 'b-2')).toBe('b-2');
    });

    it('restricts non-SUPER_ADMIN users to their own building', () => {
      expect(resolveBuildingScope(admin)).toBe('b-1');
      expect(resolveBuildingScope(admin, 'b-1')).toBe('b-1');
    });

    it('throws ForbiddenError when non-SUPER_ADMIN requests another building', () => {
      expect(() => resolveBuildingScope(admin, 'b-2')).toThrow(ForbiddenError);
    });
  });

  describe('assertSameBuilding', () => {
    it('allows SUPER_ADMIN across buildings', () => {
      expect(() => assertSameBuilding(superAdmin, 'b-2')).not.toThrow();
    });

    it('blocks non-SUPER_ADMIN from accessing another building resource', () => {
      expect(() => assertSameBuilding(admin, 'b-2')).toThrow(ForbiddenError);
    });
  });
});
