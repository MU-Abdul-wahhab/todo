import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateTodoDto } from '../dto/create-todo.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Todo, TodoDocument } from '../todo.schema';
import { Model, Types } from 'mongoose';
import { UserService } from '../../user/providers/user.service';
import { API_ERROR_MESSAGE } from '../../common/constants/api-error-message.constant';
import { UpdateTodoDto } from '../dto/update-todo.dto';

@Injectable()
export class TodoService {
  constructor(
    @InjectModel(Todo.name)
    private readonly todoModel: Model<TodoDocument>,

    private readonly userService: UserService,
  ) {}

  public async createTodo(createTodoDto: CreateTodoDto, userId: string) {
    const currentUser = await this.userService.findById(userId);

    if (!currentUser) {
      throw new UnauthorizedException();
    }

    const isAlreadyExist = await this.findByTitle(
      currentUser._id,
      createTodoDto.title,
    );

    if (isAlreadyExist) {
      throw new BadRequestException(
        API_ERROR_MESSAGE.common.alreadyExist(`Title ${createTodoDto.title}`),
      );
    }

    return this.todoModel.create({
      ...createTodoDto,
      user: currentUser._id,
    });
  }

  public async getAll(userId: string) {
    return await this.todoModel.find({ user: new Types.ObjectId(userId) });
  }

  public async toggleStatus(id: string, userId: string) {
    const todo = await this.findByUserAndId(id, userId);

    if (!todo)
      throw new NotFoundException(API_ERROR_MESSAGE.common.notFound('Todo'));

    return this.todoModel.findByIdAndUpdate(
      id,
      { done: !todo.done },
      { returnDocument: 'after' },
    );
  }

  public async deleteTodo(id: string , userId: string) {

    const deleted = await this.todoModel.findOneAndDelete({
      _id: new Types.ObjectId(id),
      user: new Types.ObjectId(userId),
    });

    if (!deleted) {
      throw new NotFoundException(API_ERROR_MESSAGE.common.notFound('Todo'));
    }

    return deleted;
  }

  public async updateTodo(id: string , userId : string , updateTodoDto : UpdateTodoDto) {

    if (!updateTodoDto.title && !updateTodoDto.description) {
      throw new BadRequestException(
        API_ERROR_MESSAGE.todo.titleOrDescription,
      );
    }

    const todo = await this.findByUserAndId(id, userId);

    if (!todo)
      throw new NotFoundException(API_ERROR_MESSAGE.common.notFound('Todo'));

    if(updateTodoDto.title && updateTodoDto.title === todo.title) {
      throw new BadRequestException(API_ERROR_MESSAGE.todo.newTitle)
    }

    if (updateTodoDto.description && updateTodoDto.description === todo.description) {
      throw new BadRequestException(
      API_ERROR_MESSAGE.todo.newDescription
      );
    }

    return this.todoModel.findOneAndUpdate(
      { _id: todo._id },
      { $set: updateTodoDto },
      { returnDocument: 'after' }
    )
  }

  private async findByTitle(userId: Types.ObjectId, title: string) {
    return this.todoModel.findOne({
      user: userId,
      title: title,
    });
  }

  private async findByUserAndId(id : string , userId: string) {
    return this.todoModel.findOne({
      _id: new Types.ObjectId(id),
      user: new Types.ObjectId(userId),
    });
  }
}
