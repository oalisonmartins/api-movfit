import { IsNotEmpty, IsNumberString, IsString } from "class-validator"

export class EnvironmentVariables {
  @IsNumberString()
  declare PORT: string

  @IsString()
  @IsNotEmpty()
  declare DATABASE_URL: string

  @IsString()
  @IsNotEmpty()
  declare REDIS_URL: string

  @IsString()
  @IsNotEmpty()
  declare JWT_SECRET: string

  @IsString()
  @IsNotEmpty()
  declare JWT_TOKEN_AUDIENCE: string

  @IsString()
  @IsNotEmpty()
  declare JWT_TOKEN_ISSUER: string

  @IsString()
  @IsNotEmpty()
  declare JWT_TOKEN_TTL: string

  @IsString()
  @IsNotEmpty()
  declare JWT_REFRESH_TOKEN_TTL: string

  @IsString()
  @IsNotEmpty()
  declare JWT_PASSWORD_RESET_TOKEN_TTL: string

  @IsString()
  @IsNotEmpty()
  declare SMTP_HOST: string

  @IsNumberString()
  declare SMTP_PORT: string

  @IsString()
  @IsNotEmpty()
  declare SMTP_USER: string

  @IsString()
  @IsNotEmpty()
  declare SMTP_PASS: string

  @IsString()
  @IsNotEmpty()
  declare PASSWORD_RESET_URL: string

  @IsString()
  @IsNotEmpty()
  declare PASSWORD_RESET_DEEP_LINK: string
}
