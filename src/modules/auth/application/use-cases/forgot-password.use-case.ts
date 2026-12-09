import { Injectable, Logger } from "@nestjs/common"
import { MailSender } from "src/modules/mail/domain/contracts/mail-sender.contract"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { TokenGenerator } from "../../domain/contracts/token-generator.contract"
import { ForgotPasswordInput } from "../types/forgot-password.type"

@Injectable()
export class ForgotPasswordUseCase {
  private readonly logger = new Logger(ForgotPasswordUseCase.name)

  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenGenerator: TokenGenerator,
    private readonly mailSender: MailSender,
  ) {}

  async execute(input: ForgotPasswordInput): Promise<void> {
    const user = await this.userRepository.findOneByEmail(input.email)

    if (user === null) {
      return
    }

    const token = await this.tokenGenerator.generatePasswordResetToken({
      sub: user.id,
      email: user.email,
      purpose: "password_reset",
    })

    // Not awaited: otherwise timing and SMTP failures reveal which e-mails exist.
    this.mailSender
      .sendPasswordResetEmail({
        name: user.name,
        email: user.email,
        token,
      })
      .catch(() => this.logger.error("Failed to send password reset e-mail"))
  }
}
