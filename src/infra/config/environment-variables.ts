import { IsNotEmpty, IsNumberString, IsString } from "class-validator"

// Only variables read with getOrThrow or at startup are listed; S3, social, weather and USDA stay optional.
export class EnvironmentVariables {
  @IsNumberString()
  PORT!: string

  @IsString()
  @IsNotEmpty()
  DATABASE_URL!: string

  @IsString()
  @IsNotEmpty()
  REDIS_URL!: string

  @IsString()
  @IsNotEmpty()
  JWT_SECRET!: string

  @IsString()
  @IsNotEmpty()
  JWT_TOKEN_AUDIENCE!: string

  @IsString()
  @IsNotEmpty()
  JWT_TOKEN_ISSUER!: string

  @IsNumberString()
  JWT_TOKEN_TTL!: string

  @IsNumberString()
  JWT_REFRESH_TOKEN_TTL!: string

  @IsNumberString()
  JWT_PASSWORD_RESET_TOKEN_TTL!: string

  @IsString()
  @IsNotEmpty()
  SMTP_HOST!: string

  @IsNumberString()
  SMTP_PORT!: string

  @IsString()
  @IsNotEmpty()
  SMTP_USER!: string

  @IsString()
  @IsNotEmpty()
  SMTP_PASS!: string

  @IsString()
  @IsNotEmpty()
  PASSWORD_RESET_URL!: string

  @IsString()
  @IsNotEmpty()
  PASSWORD_RESET_DEEP_LINK!: string
}
