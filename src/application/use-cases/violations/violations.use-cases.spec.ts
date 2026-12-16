import {
  Violation,
  ViolationSeverity,
  ViolationType,
} from '../../../domain/entities/violation.entity';
import { NotFoundError } from '../../../domain/errors/domain.error';
import type { IViolationRepository } from '../../../domain/repositories/violation.repository';
import { AcknowledgeViolationUseCase } from './acknowledge-violation.use-case';
import { GetViolationStatsUseCase } from './get-violation-stats.use-case';
import { GetViolationUseCase } from './get-violation.use-case';
import { ListViolationsUseCase } from './list-violations.use-case';
import { ResolveViolationUseCase } from './resolve-violation.use-case';

describe('Violations Use Cases', () => {
  const repo: jest.Mocked<IViolationRepository> = {
    createAndSave: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    findForStats: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(() => jest.clearAllMocks());

  it('paginates violations list', async () => {
    repo.findAll.mockResolvedValue([[], 0]);
    const res = await new ListViolationsUseCase(repo).execute({
      building_id: 'b-1',
      limit: 10,
      offset: 0,
    });
    expect(res).toEqual({ data: [], total: 0, page: 1, pages: 0 });
  });

  it('acknowledges and resolves violations', async () => {
    const v = new Violation({
      id: '1',
      track_id: 't-1',
      violation_type: ViolationType.RUNNING,
      severity: ViolationSeverity.HIGH,
      camera_id: 'cam-1',
      location: 'Lobby',
      alert_sent: false,
      acknowledged: false,
      resolved: false,
      timestamp: new Date(),
      created_at: new Date(),
    });
    repo.findById.mockResolvedValue(v);
    repo.save.mockImplementation((item) => Promise.resolve(item));

    const acked = await new AcknowledgeViolationUseCase(repo).execute(
      '1',
      'u-1',
      { actions_taken: 'Dispatched guard' },
      'b-1',
    );
    expect(acked.acknowledged).toBe(true);
    expect(acked.actions_taken).toBe('Dispatched guard');

    const resolved = await new ResolveViolationUseCase(repo).execute(
      '1',
      'u-1',
      'b-1',
    );
    expect(resolved.resolved).toBe(true);
  });

  it('aggregates violation stats accurately', async () => {
    repo.findForStats.mockResolvedValue([
      {
        violation_type: ViolationType.LYING,
        severity: ViolationSeverity.CRITICAL,
        resolved: false,
        acknowledged: false,
      } as Violation,
    ]);

    const stats = await new GetViolationStatsUseCase(repo).execute(
      undefined,
      'b-1',
    );
    expect(stats.total).toBe(1);
    expect(stats.unresolved).toBe(1);
    expect(stats.by_severity.critical).toBe(1);
  });

  it('throws NotFoundError when violation is missing', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(
      new GetViolationUseCase(repo).execute('999', 'b-1'),
    ).rejects.toThrow(NotFoundError);
  });
});
