import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator"
import type { SigninWithSocialProviderInput } from "../../application/types/signin-with-social-provider.type"
import { AUTH_PROVIDERS, type AuthProvider } from "../../domain/enums/auth-provider.enum"

export class SigninWithSocialProviderRequestDto implements SigninWithSocialProviderInput {
  @ApiProperty({ enum: AUTH_PROVIDERS })
  @IsEnum(AUTH_PROVIDERS)
  provider!: AuthProvider

  @ApiProperty({ description: "identityToken da Apple ou idToken do Google" })
  @IsString()
  @IsNotEmpty()
  identityToken!: string

  @ApiPropertyOptional({ description: "Nome enviado pela Apple só no primeiro login" })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string
}
