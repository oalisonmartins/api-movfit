import { BadRequestException, Injectable } from "@nestjs/common"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"

@Injectable()
export class DeactiveDietUsecase {
  constructor(private readonly dietRepository: DietRepository) {}

  async execute(userId: string) {
    const activeDiet = await this.dietRepository.findOneWhere({
      userId,
      isActive: true,
    })

    if (!activeDiet) {
      throw new BadRequestException({
        message: "Nenhuma dieta ativa foi encontrada, tente novamente.",
        code: "ACTIVE_DIET_NOT_FOUND",
      })
    }

    const nonActiveDiet = await this.dietRepository.update(activeDiet.id, {
      isActive: false,
    })

    return { dietId: nonActiveDiet.id }
  }
}
