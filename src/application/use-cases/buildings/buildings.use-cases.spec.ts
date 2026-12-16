import { Building, BuildingStatus } from '../../../domain/entities/building.entity';
import { ConflictError, NotFoundError } from '../../../domain/errors/domain.error';
import type { IBuildingRepository } from '../../../domain/repositories/building.repository';
import { CreateBuildingUseCase } from './create-building.use-case';
import { DeleteBuildingUseCase } from './delete-building.use-case';
import { GetBuildingUseCase } from './get-building.use-case';
import { ListBuildingsUseCase } from './list-buildings.use-case';
import { UpdateBuildingUseCase } from './update-building.use-case';

describe('Buildings Use Cases', () => {
  const repo: jest.Mocked<IBuildingRepository> = {
    findByNameOrCode: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    createAndSave: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(() => jest.clearAllMocks());

  it('creates a building when name and code are unique', async () => {
    const created = new Building({
      id: 'b-1',
      name: 'Demo',
      code: 'DEMO',
      status: BuildingStatus.ACTIVE,
      created_at: new Date(),
      updated_at: new Date(),
    });
    repo.findByNameOrCode.mockResolvedValue(null);
    repo.createAndSave.mockResolvedValue(created);

    const result = await new CreateBuildingUseCase(repo).execute({
      name: 'Demo',
      code: 'DEMO',
    });
    expect(result.id).toBe('b-1');
  });

  it('throws ConflictError on duplicate building name or code', async () => {
    repo.findByNameOrCode.mockResolvedValue({ id: 'b-1' } as Building);
    await expect(
      new CreateBuildingUseCase(repo).execute({ name: 'Demo', code: 'DEMO' }),
    ).rejects.toThrow(ConflictError);
  });

  it('lists buildings scoped by buildingId', async () => {
    repo.findAll.mockResolvedValue([]);
    await new ListBuildingsUseCase(repo).execute('b-1');
    expect(repo.findAll).toHaveBeenCalledWith('b-1');
  });

  it('throws NotFoundError when getting/updating/deleting a missing building', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(new GetBuildingUseCase(repo).execute('b-x')).rejects.toThrow(
      NotFoundError,
    );
    await expect(
      new UpdateBuildingUseCase(repo).execute('b-x', { name: 'New' }),
    ).rejects.toThrow(NotFoundError);
    await expect(
      new DeleteBuildingUseCase(repo).execute('b-x'),
    ).rejects.toThrow(NotFoundError);
  });
});
