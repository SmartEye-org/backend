import { Resident, ResidentStatus } from '../../../domain/entities/resident.entity';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../../../domain/errors/domain.error';
import type { IResidentRepository } from '../../../domain/repositories/resident.repository';
import { ARCFACE_EMBEDDING_DIM } from '../../../domain/utils/vector.util';
import { CreateResidentUseCase } from './create-resident.use-case';
import { EnrollResidentFaceUseCase } from './enroll-resident-face.use-case';
import { GetResidentUseCase } from './get-resident.use-case';
import { ListResidentsUseCase } from './list-residents.use-case';
import { MatchResidentFaceUseCase } from './match-resident-face.use-case';

describe('Residents Use Cases', () => {
  const repo: jest.Mocked<IResidentRepository> = {
    findAll: jest.fn(),
    findById: jest.fn(),
    findWithFaceEmbeddings: jest.fn(),
    createAndSave: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(() => jest.clearAllMocks());

  it('creates a resident or throws ConflictError on duplicate id', async () => {
    repo.findById.mockResolvedValue({ id: 'res-1' } as Resident);
    await expect(
      new CreateResidentUseCase(repo).execute({
        id: 'res-1',
        name: 'Alice',
        building_id: 'b-1',
      }),
    ).rejects.toThrow(ConflictError);
  });

  it('lists residents scoped to buildingId', async () => {
    repo.findAll.mockResolvedValue([]);
    await new ListResidentsUseCase(repo).execute('b-1');
    expect(repo.findAll).toHaveBeenCalledWith('b-1');
  });

  it('validates 512-dim ArcFace embedding when enrolling face', async () => {
    const useCase = new EnrollResidentFaceUseCase(repo);
    await expect(useCase.execute('res-1', [0.1, 0.2])).rejects.toThrow(
      ValidationError,
    );

    const resident = new Resident({
      id: 'res-1',
      name: 'Alice',
      status: ResidentStatus.ACTIVE,
      building_id: 'b-1',
      registered_at: new Date(),
      updated_at: new Date(),
    });
    repo.findById.mockResolvedValue(resident);
    repo.save.mockImplementation((r) => Promise.resolve(r));

    const embedding = new Array<number>(ARCFACE_EMBEDDING_DIM).fill(0.5);
    const saved = await useCase.execute('res-1', embedding, '/photo.jpg');
    expect(saved.face_encoding).toHaveLength(ARCFACE_EMBEDDING_DIM);
    expect(saved.photo_url).toBe('/photo.jpg');
  });

  it('matches resident with highest cosine similarity above threshold', async () => {
    const alice = new Resident({
      id: 'res-1',
      name: 'Alice',
      face_encoding: [1, 0, 0],
      status: ResidentStatus.ACTIVE,
      building_id: 'b-1',
      registered_at: new Date(),
      updated_at: new Date(),
    });
    repo.findWithFaceEmbeddings.mockResolvedValue([alice]);

    const matched = await new MatchResidentFaceUseCase(repo).execute(
      [1, 0, 0],
      'b-1',
    );
    expect(matched?.id).toBe('res-1');
  });

  it('throws NotFoundError when resident is missing', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(new GetResidentUseCase(repo).execute('missing')).rejects.toThrow(
      NotFoundError,
    );
  });
});
