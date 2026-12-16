export const PASSWORD_HASHER = Symbol('PASSWORD_HASHER');

export interface IPasswordHasher {
  hash(plain: string, rounds?: number): Promise<string>;
  compare(plain: string, hashed: string): Promise<boolean>;
}
