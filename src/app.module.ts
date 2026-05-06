import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigType } from '@nestjs/config';
import environmentValidation from './common/config/environment.validation';
import appConfig from './common/config/app.config';
import databaseConfig from './common/config/database.config';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bullmq';
import { AuthModule } from './auth/auth.module';
import { MailModule } from './mail/mail.module';
import { RedisModule } from './redis/redis.module';
import { UserModule } from './user/user.module';
import { TodoModule } from './todo/todo.module';
import redisConfig from './common/config/redis.config';


const ENV = process.env.NODE_ENV ?? 'development';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${ENV}`,
      validationSchema : environmentValidation,
      load : [appConfig , databaseConfig]
    }),
    MongooseModule.forRootAsync({
      inject : [databaseConfig.KEY],
      useFactory :(dbConfig : ConfigType<typeof databaseConfig>)=>({
        uri : dbConfig.uri,
        dbName : dbConfig.name
      })
    }),
    BullModule.forRootAsync({
      inject : [redisConfig.KEY],
      imports : [ConfigModule.forFeature(redisConfig)],
      useFactory :(config : ConfigType<typeof redisConfig>)=>{
        const redisUrl = new URL(config.host);
        return {
          connection: {
            host: redisUrl.hostname,
            port: config.port,
            password: config.password,
            tls: {},
          },
        };
      }
    }),
    AuthModule,
    MailModule,
    RedisModule,
    UserModule,
    TodoModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
