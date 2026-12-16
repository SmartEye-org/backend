import type { Camera } from './camera.entity';
import type { Floor } from './floor.entity';
import type { Resident } from './resident.entity';
import type { User } from './user.entity';

export enum BuildingStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  TRIAL = 'trial',
}

export interface GeoLocation {
  lat: number;
  lng: number;
}

export interface BuildingProps {
  id: string;
  name: string;
  code: string;
  address?: string | null;
  city?: string | null;
  location?: GeoLocation | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  status: BuildingStatus;
  subscription_expires_at?: Date | null;
  users?: User[];
  cameras?: Camera[];
  floors?: Floor[];
  residents?: Resident[];
  created_at: Date;
  updated_at: Date;
}

export class Building {
  id: string;
  name: string;
  code: string;
  address?: string | null;
  city?: string | null;
  location?: GeoLocation | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  status: BuildingStatus;
  subscription_expires_at?: Date | null;
  users?: User[];
  cameras?: Camera[];
  floors?: Floor[];
  residents?: Resident[];
  created_at: Date;
  updated_at: Date;

  constructor(props: BuildingProps) {
    Object.assign(this, props);
  }
}
