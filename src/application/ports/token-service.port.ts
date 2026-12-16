export const TOKEN_SERVICE = Symbol('TOKEN_SERVICE');

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: string;
  building_id?: string | null;
}

export interface ITokenService {
  sign(payload: AuthTokenPayload): string;
}
