import { Injectable } from "@nestjs/common"
import { GetDietMealsInput, GetDietMealsOutput } from "src/modules/diet/application/types/get-diet-meals.type"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { MealRepository } from "../../meal/domain/repositories/meal.repository"
import { DietNotFoundError } from "../errors/diet-not-found.error"

@Injectable()
export class GetDietMealsUseCase {
  constructor(
    private readonly dietRepository: DietRepository,
    private readonly mealRepository: MealRepository,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(input: GetDietMealsInput): Promise<GetDietMealsOutput> {
    const userId = this.requestContext.getUserId()

    const diet = await this.dietRepository.findOne(userId, {
      id: input.dietId,
    })

    if (diet === null) {
      throw new DietNotFoundError()
    }

    const language = this.requestContext.getLanguage()

    const meals = await this.mealRepository.findManyByDietId({
      language,
      userId,
      dietId: diet.id,
    })

    const unitSystem = this.requestContext.getUnitSystem()

    return { meals, unitSystem }
  }
}
