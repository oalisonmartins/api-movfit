import { Injectable, Logger } from "@nestjs/common"
import {
  FOOD_ENRICHMENT_BATCH_SIZE,
  FOOD_ENRICHMENT_MAX_FOODS_PER_RUN,
  FOOD_ENRICHMENT_VERSION,
} from "../../domain/constants/food-enrichment.constant"
import { FoodEnrichmentRepository } from "../../domain/repositories/food-enrichment.repository"
import type {
  FoodPendingEnrichment,
  SaveFoodEnrichmentInput,
} from "../../domain/repositories/types/food-enrichment.type"
import { classifyFood } from "../utils/classify-food.util"
import { resolveFoodVisibility } from "../utils/resolve-food-visibility.util"
import { resolveReferenceFoodPortions } from "../utils/resolve-reference-food-portions.util"

const enrichFood = (food: FoodPendingEnrichment): SaveFoodEnrichmentInput => {
  const { category, tags } = classifyFood(food)
  const { isHidden, hiddenReason } = resolveFoodVisibility({ ...food, tags })

  return {
    foodId: food.id,
    version: FOOD_ENRICHMENT_VERSION,
    category,
    tags,
    isHidden,
    hiddenReason,
    referencePortions: resolveReferenceFoodPortions({ names: food.names, category }),
  }
}

/**
 * Classifica (categoria e marcadores), decide se o alimento aparece na busca e atribui medidas caseiras aos alimentos
 * ainda não enriquecidos na versão atual das regras. Roda em lotes; devolve quantos alimentos foram enriquecidos.
 */
@Injectable()
export class EnrichFoodsUseCase {
  private readonly logger = new Logger(EnrichFoodsUseCase.name)

  constructor(private readonly foodEnrichmentRepository: FoodEnrichmentRepository) {}

  async execute(): Promise<number> {
    let enrichedCount = 0

    while (enrichedCount < FOOD_ENRICHMENT_MAX_FOODS_PER_RUN) {
      const pendingFoods = await this.foodEnrichmentRepository.findPending({
        version: FOOD_ENRICHMENT_VERSION,
        limit: FOOD_ENRICHMENT_BATCH_SIZE,
      })

      if (pendingFoods.length === 0) break

      await this.foodEnrichmentRepository.saveMany(pendingFoods.map(enrichFood))
      enrichedCount += pendingFoods.length

      if (pendingFoods.length < FOOD_ENRICHMENT_BATCH_SIZE) break
    }

    if (enrichedCount > 0)
      this.logger.log(`${enrichedCount} alimentos classificados (versão ${FOOD_ENRICHMENT_VERSION}).`)

    return enrichedCount
  }
}
