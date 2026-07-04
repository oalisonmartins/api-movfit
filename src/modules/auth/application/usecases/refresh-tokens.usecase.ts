import { Injectable, UnauthorizedException } from '@nestjs/common'
import { AuthOutput } from 'src/modules/auth/application/types/auth.types'
import { RefreshTokensInput } from 'src/modules/auth/application/types/refresh-tokens.types'
import { TokenGenerator } from 'src/modules/auth/domain/contracts/token-generator.contract'
import { TokenVerificator } from 'src/modules/auth/domain/contracts/token-verificator.contract'
import { UsersRepository } from 'src/modules/users/repositories/users-repository'

@Injectable()
export class RefreshTokensUseCase {
  constructor(
    private readonly tokenGenerator: TokenGenerator,
    private readonly tokenVerificator: TokenVerificator,
    private readonly usersRepository: UsersRepository,
  ) {}

  async execute(input: RefreshTokensInput): Promise<AuthOutput> {
    const { sub } = await this.tokenVerificator.verify(input.refreshToken)

    const user = await this.usersRepository.findOneById(sub)

    if (!user) {
      throw new UnauthorizedException({
        message: 'Usuário não existente',
        code: 'NONEXISTENT_USER',
      })
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenGenerator.generateAccessToken(user.id),
      this.tokenGenerator.generateRefreshToken(user.id),
    ])

    return { accessToken, refreshToken }
  }
}
