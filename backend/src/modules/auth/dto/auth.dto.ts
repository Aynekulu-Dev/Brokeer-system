import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString() @IsNotEmpty()
  storeName: string;

  @IsString() @IsNotEmpty()
  ownerName: string;

  @IsString() @IsNotEmpty()
  phoneNumber: string;

  @IsString() @IsNotEmpty()
  city: string;

  @IsString() @MinLength(6)
  password: string;
}

export class LoginDto {
  @IsString() @IsNotEmpty()
  phoneNumber: string;

  @IsString() @IsNotEmpty()
  password: string;
}
