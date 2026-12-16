import type { Floor } from '../../../domain/entities/floor.entity';
import type { IFloorRepository } from '../../../domain/repositories/floor.repository';

export interface CreateFloorInput {
  building_id: string;
  name: string;
  level: number;
  map_image_url?: string;
  map_width?: number;
  map_height?: number;
}

export class CreateFloorUseCase {
  constructor(private readonly floorRepo: IFloorRepository) {}

  execute(input: CreateFloorInput): Promise<Floor> {
    return this.floorRepo.createAndSave(input);
  }
}
