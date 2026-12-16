import type { Building } from './building.entity';

export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  SUPERVISOR = 'supervisor',
  SECURITY = 'security',
  VIEWER = 'viewer',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

export interface UserProps {
  id: string;
  email: string;
  password?: string;
  full_name: string;
  phone?: string | null;
  role: UserRole;
  status: UserStatus;
  building_id?: string | null;
  building?: Building;
  avatar_url?: string | null;
  last_login_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export class User {
  id: string;
  email: string;
  password?: string;
  full_name: string;
  phone?: string | null;
  role: UserRole;
  status: UserStatus;
  building_id?: string | null;
  building?: Building;
  avatar_url?: string | null;
  last_login_at?: Date | null;
  created_at: Date;
  updated_at: Date;

  constructor(props: UserProps) {
    Object.assign(this, props);
  }
}
