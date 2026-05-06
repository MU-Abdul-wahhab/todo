import { Injectable } from '@nestjs/common';
import { randomInt } from 'crypto';
import { randomBytes } from 'node:crypto';

@Injectable()
export class TokenProvider {

  public generateToken(): string{
    return randomBytes(32).toString('hex')
  }

  public generateTokenTime(minutes : number = 5) : Date{
    return new Date(Date.now() + minutes * 60 * 1000)
  }

  public isTokenExpired(tokenTime: Date): boolean {
    return Date.now() > tokenTime.getTime();
  }

}
