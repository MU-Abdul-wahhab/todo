import { Module } from '@nestjs/common';
import { RedisClient } from './providers/redis-client.provider';
import { RedisService } from './providers/redis.service';
import { ConfigModule } from '@nestjs/config';
import redisConfig from '../common/config/redis.config';

@Module({
  imports : [ConfigModule.forFeature(redisConfig)],
  providers: [RedisClient, RedisService],
  exports : [RedisService]
})
export class RedisModule {}