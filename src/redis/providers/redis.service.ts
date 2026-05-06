import { Injectable } from '@nestjs/common';
import { RedisPayload } from '../interfaces/redis-payload.interface';
import { RedisClient } from './redis-client.provider';
import { RedisPrefixEnum } from '../enums/redis-key-prefix.constant';

@Injectable()
export class RedisService {

  constructor(private readonly redisClient : RedisClient) {

  }
  public async set(payload : RedisPayload) : Promise<void> {
    await this.redisClient.set(`${payload.prefix}:${payload.key}`, payload.value , 'EX', payload.ttl);
  }

  public async get(prefix : RedisPrefixEnum,key : string) : Promise<string | null> {
    return this.redisClient.get(`${prefix}:${key}`);
  }

  async delete(key : string) : Promise<void> {
    await this.redisClient.del(key);
  }


}
