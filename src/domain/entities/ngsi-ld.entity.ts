export interface NgsiLdProps {
  id: string;
  type: string;
  data: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
}

export class NgsiLd {
  id: string;
  type: string;
  data: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;

  constructor(props: NgsiLdProps) {
    Object.assign(this, props);
  }
}
