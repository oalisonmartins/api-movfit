import { ApiProperty } from '@nestjs/swagger/dist'
import { AuthOutput } from 'src/modules/auth/application/types/auth.types'

export class AuthResponseDto implements AuthOutput {
  @ApiProperty({ type: 'string' })
  readonly accessToken: string

  @ApiProperty({ type: 'string' })
  readonly refreshToken: string
}
