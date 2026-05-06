import { RedisPrefixEnum } from '../enums/redis-key-prefix.constant';

export interface RedisPayload{

  prefix : RedisPrefixEnum;
  key : string;
  value : string;
  ttl : number;

}