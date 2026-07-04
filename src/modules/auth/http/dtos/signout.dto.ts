import { IsJWT } from 'class-validator'
import { SignoutInput } from 'src/modules/auth/application/types/signout.types'

export class SignoutRequestDto implements SignoutInput {
  @IsJWT({ message: 'Token inválido' })
  readonly accessToken: string

  @IsJWT({ message: 'Token inválido' })
  readonly refreshToken: string
}
