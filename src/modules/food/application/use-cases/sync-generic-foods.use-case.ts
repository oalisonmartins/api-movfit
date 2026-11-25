import { Injectable, Logger } from "@nestjs/common"
import { GENERIC_FOOD_GROUPS, type GenericFoodGroup } from "../../domain/constants/food-curation.constant"
import { GenericFoodRepository } from "../../domain/repositories/generic-food.repository"
import type { GenericFood, TacoVarietyFood } from "../../domain/repositories/types/generic-food.type"
import { averageFoodNutrition } from "../utils/average-food-nutrition.util"

/** Grupos com menos variedades no banco que isso não viram alimento médio (ainda não há o que unificar). */
const MIN_VARIETIES_FOR_GENERIC_FOOD = 2

const buildGenericFood = (group: GenericFoodGroup, varieties: readonly TacoVarietyFood[]): GenericFood | null => {
  if (varieties.length < MIN_VARIETIES_FOR_GENERIC_FOOD) return null

  const nutrition = averageFoodNutrition(varieties)

  if (!nutrition) return null

  return {
    externalId: group.key,
    names: { pt: [group.names.pt, ...varieties.map(variety => variety.name)], en: group.names.en, es: group.names.es },
    ...nutrition,
  }
}

const isSameGenericFood = (first: GenericFood, second: GenericFood) => JSON.stringify(first) === JSON.stringify(second)

const toComparable = ({ externalId, names, ...nutrition }: GenericFood): GenericFood => ({
  externalId,
  names: { pt: [...names.pt], en: names.en, es: names.es },
  caloriesPer100g: nutrition.caloriesPer100g,
  proteinsPer100g: nutrition.proteinsPer100g,
  carbohydratesPer100g: nutrition.carbohydratesPer100g,
  fatsPer100g: nutrition.fatsPer100g,
  fibersPer100g: nutrition.fibersPer100g,
  totalSugarsPer100g: nutrition.totalSugarsPer100g,
  addedSugarsPer100g: nutrition.addedSugarsPer100g,
})

/**
 * Cria e mantém os alimentos médios (fonte `GENERIC`): para cada grupo de variedades parecidas da TACO (maçã, banana,
 * feijão…), um alimento com a média dos nutrientes e os nomes das variedades para a busca. Só grava o que mudou, então
 * pode rodar a cada ciclo do enriquecimento. As variedades ficam ocultas pelo enriquecimento (`MERGED_VARIETY`).
 * Devolve quantos alimentos médios foram criados ou atualizados.
 */
@Injectable()
export class SyncGenericFoodsUseCase {
  private readonly logger = new Logger(SyncGenericFoodsUseCase.name)

  constructor(private readonly genericFoodRepository: GenericFoodRepository) {}

  async execute(): Promise<number> {
    const [varieties, currentFoods] = await Promise.all([
      this.genericFoodRepository.findTacoVarieties(GENERIC_FOOD_GROUPS.flatMap(group => [...group.tacoExternalIds])),
      this.genericFoodRepository.findAll(),
    ])
    const varietiesByExternalId = new Map(varieties.map(variety => [variety.externalId, variety]))
    const currentByExternalId = new Map(currentFoods.map(food => [food.externalId, toComparable(food)]))

    const changedFoods = GENERIC_FOOD_GROUPS.flatMap(group => {
      const groupVarieties = group.tacoExternalIds.flatMap(externalId => {
        const variety = varietiesByExternalId.get(externalId)

        return variety ? [variety] : []
      })
      const genericFood = buildGenericFood(group, groupVarieties)

      if (!genericFood) return []

      const current = currentByExternalId.get(genericFood.externalId)

      return current && isSameGenericFood(current, toComparable(genericFood)) ? [] : [genericFood]
    })

    await this.genericFoodRepository.saveMany(changedFoods)

    if (changedFoods.length > 0) this.logger.log(`${changedFoods.length} alimentos médios criados ou atualizados.`)

    return changedFoods.length
  }
}
