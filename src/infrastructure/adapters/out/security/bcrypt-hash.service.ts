import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { HashServicePort } from '../../../../application/ports/out/hash-service.port';

@Injectable()
export class BcryptHashService implements HashServicePort {
  private readonly saltRounds = 10;

  async hash(value: string): Promise<string> {
    return bcrypt.hash(value, this.saltRounds);
  }

  async compare(value: string, hash: string): Promise<boolean> {
    return bcrypt.compare(value, hash);
  }
}
