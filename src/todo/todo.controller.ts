import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { API_RESPONSE_MESSAGES } from '../common/constants/api-success-message.constant';
import { ApiResponseMessage } from '../common/decorators/api-response-message';
import { TodoService } from './provders/todo.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { ActiveUser } from '../auth/decorators/active-user.decorator';
import { IdParamDto } from './dto/id-param.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';

@Controller('todos')
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiResponseMessage(API_RESPONSE_MESSAGES.TODO.GET_ALL)
  public getAll(@ActiveUser('userId') userId: string) {
    return this.todoService.getAll(userId);
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiResponseMessage(API_RESPONSE_MESSAGES.TODO.CREATE)
  public createTodo(
    @Body() createTodoDto: CreateTodoDto,
    @ActiveUser('userId') userId: string,
  ) {
    return this.todoService.createTodo(createTodoDto, userId);
  }

  @Patch(':id/done')
  @HttpCode(HttpStatus.OK)
  @ApiResponseMessage(API_RESPONSE_MESSAGES.TODO.UPDATE)
  public toggleStatus(
    @Param() paramDto: IdParamDto,
    @ActiveUser('userId') userId: string,
  ) {
    return this.todoService.toggleStatus(paramDto.id, userId);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiResponseMessage(API_RESPONSE_MESSAGES.TODO.UPDATE)
  public updateTodo(
    @Param() param: IdParamDto,
    @Body() updateTodoDto: UpdateTodoDto,
    @ActiveUser('userId') userId: string,
  ) {
    return this.todoService.updateTodo(param.id, userId , updateTodoDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiResponseMessage(API_RESPONSE_MESSAGES.TODO.DELETE)
  public deleteTodo(
    @Param() paramDto: IdParamDto,
    @ActiveUser('userId') userId: string,
  ) {
    return this.todoService.deleteTodo(paramDto.id, userId);
  }
}
