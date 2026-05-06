import {
  BaseStringAndLengthValidator,
  OptionalAndLengthValidator,
} from '../../common/decorators/api-validation.decorator';

export class CreateTodoDto{

  @BaseStringAndLengthValidator('title' , 5 , 20)
  title : string;

  @OptionalAndLengthValidator('description' , 10 , 100)
  description? : string;

}