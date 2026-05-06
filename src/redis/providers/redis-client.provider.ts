import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import redisConfig from '../../common/config/redis.config';
import { type ConfigType } from '@nestjs/config';

@Injectable()
export class RedisClient extends Redis{

  constructor(
    @Inject(redisConfig.KEY)
    config : ConfigType<typeof redisConfig>
  ){
    const redisUrl = new URL(config.host)
    super({
      host : redisUrl.host,
      port: config.port,
      password : config.password,
      tls : {}
    })
  }

}
