import { PersonType } from '../entities/detection.entity';
import {
  ViolationSeverity,
  ViolationType,
} from '../entities/violation.entity';
import {
  getAlertLevel,
  getEventDetails,
  mapToSeverity,
  mapToViolationType,
} from './violation-mapper.util';

describe('violation-mapper.util', () => {
  it('maps raw violation types case-insensitively and returns null for unknown', () => {
    expect(mapToViolationType('LYING')).toBe(ViolationType.LYING);
    expect(mapToViolationType('running')).toBe(ViolationType.RUNNING);
    expect(mapToViolationType('unknown_type')).toBeNull();
    expect(mapToViolationType(null)).toBeNull();
  });

  it('maps raw severity with MEDIUM default fallback', () => {
    expect(mapToSeverity('critical')).toBe(ViolationSeverity.CRITICAL);
    expect(mapToSeverity('unknown')).toBe(ViolationSeverity.MEDIUM);
    expect(mapToSeverity(undefined)).toBe(ViolationSeverity.MEDIUM);
  });

  it('formats event details and alert levels', () => {
    expect(
      getEventDetails({
        person_name: 'Alice',
        person_type: PersonType.RESIDENT,
        action: 'walking',
      }),
    ).toBe('Known - Alice (walking)');
    expect(
      getAlertLevel({ person_type: PersonType.UNKNOWN, action: 'standing' }),
    ).toBe('warning');
    expect(
      getAlertLevel({ person_type: PersonType.RESIDENT, action: 'walking' }),
    ).toBe('normal');
  });
});
