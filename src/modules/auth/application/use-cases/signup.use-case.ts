import { ConflictException, Injectable } from '@nestjs/common'
import { AuthOutput } from 'src/modules/auth/application/types/auth.types'
import { SignupInput } from 'src/modules/auth/application/types/signup.types'
import { PasswordHasher } from 'src/modules/auth/domain/contracts/password-hasher.contract'
import { TokenGenerator } from 'src/modules/auth/domain/contracts/token-generator.contract'
import { UsersRepository } from 'src/modules/users/repositories/users-repository'

@Injectable()
export class SignupUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenGenerator: TokenGenerator,
  ) {}

  async execute(input: SignupInput): Promise<AuthOutput> {
    const hash = await this.passwordHasher.hash(input.password)
    const existingUser = await this.usersRepository.findOneByEmail(input.email)

    if (existingUser) {
      throw new ConflictException({
        message: 'Este e-mail já está em uso.',
        code: 'EMAIL_ALREADY_IN_USE',
      })
    }

    const user = await this.usersRepository.create({
      ...input,
      password: hash,
    })

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenGenerator.generateAccessToken(user.id),
      this.tokenGenerator.generateRefreshToken(user.id),
    ])

    return { accessToken, refreshToken }
  }
}
