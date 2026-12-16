import type { Resident } from '../../../domain/entities/resident.entity';
import type { IResidentRepository } from '../../../domain/repositories/resident.repository';
import {
  cosineSimilarity,
  DEFAULT_FACE_MATCH_THRESHOLD,
} from '../../../domain/utils/vector.util';

export class MatchResidentFaceUseCase {
  constructor(private readonly residentRepo: IResidentRepository) {}

  async execute(
    faceEncoding: number[],
    buildingId?: string,
    threshold = DEFAULT_FACE_MATCH_THRESHOLD,
    activeOnly = true,
  ): Promise<Resident | null> {
    const residents = await this.residentRepo.findWithFaceEmbeddings(
      buildingId,
      activeOnly,
    );

    let bestMatch: Resident | null = null;
    let bestSimilarity = threshold;

    for (const resident of residents) {
      if (!resident.face_encoding?.length) continue;

      const similarity = cosineSimilarity(faceEncoding, resident.face_encoding);
      if (similarity > bestSimilarity) {
        bestSimilarity = similarity;
        bestMatch = resident;
      }
    }

    return bestMatch;
  }
}
