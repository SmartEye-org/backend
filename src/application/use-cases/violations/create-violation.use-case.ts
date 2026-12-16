import type { PersonType } from '../../../domain/entities/detection.entity';
import type {
  Violation,
  ViolationAiMetadata,
  ViolationSeverity,
  ViolationType,
} from '../../../domain/entities/violation.entity';
import type { IViolationRepository } from '../../../domain/repositories/violation.repository';

export interface CreateViolationInput {
  track_id: string;
  person_type?: PersonType;
  person_id?: string;
  violation_type: ViolationType;
  severity: ViolationSeverity;
  camera_id: string;
  location: string;
  snapshot_url?: string;
  video_url?: string;
  description?: string;
  timestamp: string;
  floor_id?: string | null;
  map_x?: number | null;
  map_y?: number | null;
  ai_metadata?: ViolationAiMetadata | null;
}

export class CreateViolationUseCase {
  constructor(private readonly violationRepo: IViolationRepository) {}

  execute(input: CreateViolationInput): Promise<Violation> {
    return this.violationRepo.createAndSave({
      ...input,
      timestamp: new Date(input.timestamp),
      floor_id: input.floor_id ?? null,
      map_x: input.map_x ?? null,
      map_y: input.map_y ?? null,
      ai_metadata: input.ai_metadata ?? null,
    });
  }
}
