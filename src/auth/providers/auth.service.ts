import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../../user/providers/user.service';
import { SignUpDto } from '../dto/sign-up.dto';
import { HashingProvider } from './hashing.provider';
import { TokenProvider } from './token.provider';
import { EmailProducer } from '../../mail/providers/email.producer';
import { LoginDto } from '../dto/login.dto';
import { API_ERROR_MESSAGE } from '../../common/constants/api-error-message.constant';
import { JwtTokenProvider } from './jwt-token.provider';
import { RedisService } from '../../redis/providers/redis.service';
import { RedisPrefixEnum } from '../../redis/enums/redis-key-prefix.constant';
import { MailService } from '../../mail/providers/mail.service';

@Injectable()
export class AuthService {

  constructor(
    private readonly userService: UserService,
    private readonly hashingProvider: HashingProvider,
    private readonly tokenProvider: TokenProvider,
    private readonly emailProducer : EmailProducer,
    private readonly jwtTokenProvider: JwtTokenProvider,
    private readonly redisService: RedisService,
    private readonly emailService: MailService
  ) {}

  public async signUp(signUpDto : SignUpDto) {

    const isExist = await this.userService.findByEmailAndMobile(signUpDto.email , signUpDto.mobile);

    if(isExist){
      const field = isExist.email === signUpDto.email ? 'Email' : 'Mobile'
      throw new ConflictException(API_ERROR_MESSAGE.auth.alreadyExist(field));
    }

    const token :string = this.tokenProvider.generateToken();
    const tokenTime = this.tokenProvider.generateTokenTime();
    const hashedPassword = await this.hashingProvider.hashPassword(signUpDto.password);


    const user =  await this.userService.createUser({
      ...signUpDto,
      password : hashedPassword,
      token,
      tokenTime
    });

    // try{
    //   await this.emailService.sendUserWelcome({
    //     firstName : user.firstName,
    //     lastName : user.lastName,
    //     email : user.email,
    //     token : token
    //   })
    // }catch(error){
    //   console.log(error);
    // }


   try{
     await this.emailProducer.welcomeEmail({
       firstName : user.firstName,
       lastName : user.lastName,
       email : user.email,
       token : token
     })
   }catch(error){
     console.log(error);
   }

    return user;
  }

  public async login(loginDto : LoginDto){

    const user = await this.userService.findByEmail(loginDto.email)

    if(!user?.emailVerified) throw new UnauthorizedException(API_ERROR_MESSAGE.auth.emailNotVerified)

    if(!user || !user.password){
      throw new BadRequestException(API_ERROR_MESSAGE.auth.invalidCredentials)
    }

    const isPasswordCorrect = await this.hashingProvider.verifyPassword(loginDto.password , user.password);

    if(!isPasswordCorrect) throw new BadRequestException(API_ERROR_MESSAGE.auth.invalidCredentials)

    const accessToken = await this.jwtTokenProvider.generateAccessToken({_id: user._id , email : user.email});
    const refreshToken = await this.jwtTokenProvider.generateRefreshToken(user._id)

    const userResponse = user.toObject() as Record<string, any>;
    delete userResponse.password;
    delete userResponse.passwordChangedAt;
    delete userResponse.token;
    delete userResponse.tokenTime;

    const decoded = await this.jwtTokenProvider.decode(refreshToken);
    const ttl: number = decoded.exp - Math.floor(Date.now() / 1000);

    await this.redisService.set({
      prefix : RedisPrefixEnum.REFRESH_TOKEN,
      key : userResponse._id,
      value : refreshToken,
      ttl
    })

    return { accessToken, refreshToken, user: userResponse };

  }

  public async refreshToken(userId : string, oldRefreshToken : string){
    const user = await this.userService.findById(userId);

    if(!user) throw new BadRequestException(API_ERROR_MESSAGE.auth.invalidCredentials)

    const storedRefreshToken = await this.redisService.get(RedisPrefixEnum.REFRESH_TOKEN, userId)

    if(!storedRefreshToken || storedRefreshToken !== oldRefreshToken){
      throw new UnauthorizedException(API_ERROR_MESSAGE.auth.invalidRefreshToken)
    }

    const accessToken = await this.jwtTokenProvider.generateAccessToken({
      _id : user._id,
      email : user.email
    });

    const refreshToken = await this.jwtTokenProvider.generateRefreshToken(user._id)
    const decoded = await this.jwtTokenProvider.decode(refreshToken);
    const ttl: number = decoded.exp - Math.floor(Date.now() / 1000);

    await this.redisService.set({
      prefix : RedisPrefixEnum.REFRESH_TOKEN,
      key : user._id.toString(),
      value: refreshToken,
      ttl : ttl,
    })

    return {accessToken, refreshToken}
  }

  public async verifyEmail(token : string){

    const user = await this.userService.findByToken(token);

    if(!user) throw new BadRequestException(API_ERROR_MESSAGE.auth.invalidToken);

    if (user.emailVerified)
      throw new ConflictException(API_ERROR_MESSAGE.auth.emailAlreadyVerified);

    if (!user.tokenTime) {
      await this.userService.verifyEmail(user._id);
      throw new BadRequestException(API_ERROR_MESSAGE.auth.tokenExpired);
    }

    const isExpired  = this.tokenProvider.isTokenExpired(user.tokenTime);

    if(isExpired){
      await this.userService.verifyEmail(user._id);
      throw new BadRequestException(API_ERROR_MESSAGE.auth.tokenExpired);
    }

    return await this.userService.verifyEmail(user._id);
  }



}
