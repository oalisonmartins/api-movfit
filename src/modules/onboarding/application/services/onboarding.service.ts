import { Injectable } from "@nestjs/common"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"

@Injectable()
export class OnboardingService {
  constructor(private readonly userRepository: UserRepository) {}

  async hasCompleted(userId: string): Promise<boolean> {
    const user = await this.userRepository.findOneById(userId)

    if (!user) {
      throw new UserNotFoundError()
    }

    return user.hasCompletedOnboarding
  }
}
