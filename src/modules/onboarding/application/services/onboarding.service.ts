import { Injectable, NotFoundException } from "@nestjs/common";
import { UserRepository } from "src/modules/user/domain/repositories/user.repository";

@Injectable()
export class OnboardingService {
  constructor(private readonly userRepository: UserRepository) {}

  async hasCompleted(userId: string): Promise<boolean> {
    const user = await this.userRepository.findOneById(userId);

    if (!user) {
      throw new NotFoundException({
        message: "Usuário não encontrado.",
        code: "USER_NOT_FOUND",
      });
    }

    return user.hasCompletedOnboarding;
  }
}
