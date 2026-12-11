import { Injectable } from "@nestjs/common"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { UserRepository } from "../../domain/repositories/user.repository"

@Injectable()
export class DeleteUserAccountUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(): Promise<void> {
    const userId = this.requestContext.getUserId()

    const user = await this.userRepository.findOneById(userId)

    if (user === null) {
      throw new UserNotFoundError()
    }

    await this.userRepository.delete(user.id)
  }
}
