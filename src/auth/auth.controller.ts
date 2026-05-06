import {
  Body,
  Query,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Patch,
  Get,
} from '@nestjs/common';
import { AuthService } from './providers/auth.service';
import { SignUpDto } from './dto/sign-up.dto';
import { LoginDto } from './dto/login.dto';
import { ApiResponseMessage } from '../common/decorators/api-response-message';
import { API_RESPONSE_MESSAGES } from '../common/constants/api-success-message.constant';
import { Public } from './decorators/public.decorator';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ActiveUser } from './decorators/active-user.decorator';
import { VerifyEmailDto } from './dto/verify-email.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('sign-up')
  @ApiResponseMessage(API_RESPONSE_MESSAGES.AUTH.SIGN_UP)
  public signUp(@Body() signupDto: SignUpDto) {
    return this.authService.signUp(signupDto);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('login')
  @ApiResponseMessage(API_RESPONSE_MESSAGES.AUTH.LOGIN)
  public login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @HttpCode(HttpStatus.OK)
  @Post('refresh-token')
  @ApiResponseMessage(API_RESPONSE_MESSAGES.AUTH.REFRESH_TOKEN)
  public refreshToken(
    @ActiveUser('userId') userId: string,
    @Body() refreshDto: RefreshTokenDto,
  ) {
    return this.authService.refreshToken(userId, refreshDto.refreshToken);
  }

  @Public()
  @Get('verify-email')
  @ApiResponseMessage(API_RESPONSE_MESSAGES.AUTH.VERIFY_EMAIL)
  @HttpCode(HttpStatus.OK)
  public verifyEmail(@Query() verifyEmailDto: VerifyEmailDto) {
    return this.authService.verifyEmail(verifyEmailDto.token);
  }
}
