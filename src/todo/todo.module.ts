import { Module } from '@nestjs/common';
import { TodoController } from './todo.controller';
import { TodoService } from './provders/todo.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Todo, todoSchema } from './todo.schema';
import { UserModule } from '../user/user.module';

@Module({
  controllers: [TodoController],
  providers: [TodoService],
  imports: [MongooseModule.forFeature([{name : Todo.name , schema : todoSchema}]) , UserModule],
})
export class TodoModule {}
