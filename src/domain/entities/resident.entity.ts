import type { Building } from './building.entity';

export enum ResidentStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export interface ResidentProps {
  id: string;
  name: string;
  apartment?: string | null;
  phone?: string | null;
  email?: string | null;
  face_encoding?: number[] | null;
  photo_url?: string | null;
  status: ResidentStatus;
  building_id: string;
  building?: Building;
  registered_at: Date;
  updated_at: Date;
}

export class Resident {
  id: string;
  name: string;
  apartment?: string | null;
  phone?: string | null;
  email?: string | null;
  face_encoding?: number[] | null;
  photo_url?: string | null;
  status: ResidentStatus;
  building_id: string;
  building?: Building;
  registered_at: Date;
  updated_at: Date;

  constructor(props: ResidentProps) {
    Object.assign(this, props);
  }
}
