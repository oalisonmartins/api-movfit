import { Injectable } from "@nestjs/common"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { PasswordHasher } from "../../domain/contracts/password-hasher.contract"
import { TokenGenerator } from "../../domain/contracts/token-generator.contract"
import { CurrentPasswordRequiredError } from "../errors/current-password-required.error"
import { IncorrectCurrentPasswordError } from "../errors/incorrect-current-password.error"
import { AuthOutput } from "../types/auth.type"
import { ChangePasswordInput } from "../types/change-password.type"

interface AssertCurrentPasswordInput {
  currentPassword?: string
  passwordHash: string | null
}

@Injectable()
export class ChangePasswordUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenGenerator: TokenGenerator,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute({ currentPassword, newPassword }: ChangePasswordInput): Promise<AuthOutput> {
    const userId = this.requestContext.getUserId()

    const user = await this.userRepository.findOneById(userId)

    if (user === null) {
      throw new UserNotFoundError()
    }

    await this.assertCurrentPassword({ currentPassword, passwordHash: user.passwordHash })

    const newPasswordHash = await this.passwordHasher.hash(newPassword)

    await this.userRepository.changePassword(user.id, newPasswordHash)

    // A troca atualiza `passwordChangedAt`, revogando todos os tokens anteriores (inclusive os desta sessão).
    // Novos tokens são emitidos depois da troca para manter o usuário autenticado no dispositivo atual.
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenGenerator.generateAccessToken(user.id),
      this.tokenGenerator.generateRefreshToken(user.id),
    ])

    return { accessToken, refreshToken }
  }

  private async assertCurrentPassword({ currentPassword, passwordHash }: AssertCurrentPasswordInput): Promise<void> {
    if (passwordHash === null) {
      return
    }

    if (currentPassword === undefined) {
      throw new CurrentPasswordRequiredError()
    }

    const isValidPassword = await this.passwordHasher.compare(currentPassword, passwordHash)

    if (!isValidPassword) {
      throw new IncorrectCurrentPasswordError()
    }
  }
}
