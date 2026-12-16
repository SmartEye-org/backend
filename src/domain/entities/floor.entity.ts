import type { Building } from './building.entity';

export interface FloorProps {
  id: string;
  building_id: string;
  building?: Building;
  name: string;
  level: number;
  map_image_url?: string | null;
  map_width?: number | null;
  map_height?: number | null;
  created_at: Date;
  updated_at: Date;
}

export class Floor {
  id: string;
  building_id: string;
  building?: Building;
  name: string;
  level: number;
  map_image_url?: string | null;
  map_width?: number | null;
  map_height?: number | null;
  created_at: Date;
  updated_at: Date;

  constructor(props: FloorProps) {
    Object.assign(this, props);
  }
}
