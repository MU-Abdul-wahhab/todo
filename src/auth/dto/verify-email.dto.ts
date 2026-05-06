import { BaseStringValidator } from '../../common/decorators/api-validation.decorator';

export class VerifyEmailDto{

  @BaseStringValidator('token')
  token : string;

}