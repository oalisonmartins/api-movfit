import { Injectable } from "@nestjs/common"
import { AuthOutput } from "src/modules/auth/application/types/auth.type"
import { SignupInput } from "src/modules/auth/application/types/signup.type"
import { PasswordHasher } from "src/modules/auth/domain/contracts/password-hasher.contract"
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { EmailAlreadyInUseError } from "../errors/email-already-in-use.error"

@Injectable()
export class SignupUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenGenerator: TokenGenerator,
  ) {}

  async execute(input: SignupInput): Promise<AuthOutput> {
    const [hash, existingUser] = await Promise.all([
      this.passwordHasher.hash(input.password),
      this.userRepository.findOneByEmail(input.email),
    ])

    if (existingUser) {
      throw new EmailAlreadyInUseError()
    }

    const user = await this.userRepository.create({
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
