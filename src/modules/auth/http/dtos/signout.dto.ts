import { IsNotEmpty, IsString } from "class-validator"

export class SignoutRequestDto {
  @IsString()
  @IsNotEmpty()
  accessToken!: string

  @IsString()
  @IsNotEmpty()
  refreshToken!: string
}
