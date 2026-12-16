import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import type { IPasswordHasher } from '../../application/ports/password-hasher.port';

@Injectable()
export class BcryptPasswordHasherAdapter implements IPasswordHasher {
  async hash(plain: string, rounds = 10): Promise<string> {
    const salt = await bcrypt.genSalt(rounds);
    return bcrypt.hash(plain, salt);
  }

  compare(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }
}
