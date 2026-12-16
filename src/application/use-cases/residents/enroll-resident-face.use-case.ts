import type { Resident } from '../../../domain/entities/resident.entity';
import {
  NotFoundError,
  ValidationError,
} from '../../../domain/errors/domain.error';
import type { IResidentRepository } from '../../../domain/repositories/resident.repository';
import { ARCFACE_EMBEDDING_DIM } from '../../../domain/utils/vector.util';

export class EnrollResidentFaceUseCase {
  constructor(private readonly residentRepo: IResidentRepository) {}

  async execute(
    id: string,
    embedding: number[],
    photoUrl?: string,
  ): Promise<Resident> {
    if (
      !Array.isArray(embedding) ||
      embedding.length !== ARCFACE_EMBEDDING_DIM
    ) {
      throw new ValidationError(
        `Face embedding must be a ${ARCFACE_EMBEDDING_DIM}-dimensional array, got ${embedding?.length}`,
      );
    }

    const resident = await this.residentRepo.findById(id, true);
    if (!resident) {
      throw new NotFoundError(`Resident #${id} not found`);
    }

    resident.face_encoding = embedding;
    if (photoUrl) {
      resident.photo_url = photoUrl;
    }

    return this.residentRepo.save(resident);
  }
}
