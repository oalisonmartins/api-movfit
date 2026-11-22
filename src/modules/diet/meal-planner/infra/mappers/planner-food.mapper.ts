import type { Food as PrismaFood, FoodPortion as PrismaFoodPortion } from "generated/prisma/client"
import { classifyFood } from "src/modules/food/application/utils/classify-food.util"
import { resolveReferenceFoodPortions } from "src/modules/food/application/utils/resolve-reference-food-portions.util"
import { FOOD_ENRICHMENT_VERSION } from "src/modules/food/domain/constants/food-enrichment.constant"
import type { FoodPortion } from "src/modules/food/domain/entities/food-portion.entity"
import { toLocalizedFoodNames } from "src/modules/food/infra/mappers/localized-food-names.mapper"
import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"

const FALLBACK_NAME_LANGUAGES = ["en", "pt", "es"] as const

export type PrismaFoodWithPortions = PrismaFood & { portions: PrismaFoodPortion[] }

const resolveName = (names: Record<string, string>, language: string) =>
  [language, ...FALLBACK_NAME_LANGUAGES].map(candidate => names[candidate]).find(Boolean) ?? ""

/**
 * Converte o alimento do banco no formato do planejador. Se o enriquecimento agendado ainda não processou o alimento
 * na versão atual (ex.: recém-importado do catálogo), a classificação e as medidas de referência são calculadas aqui,
 * em memória, com as mesmas regras.
 */
export const toPlannerFood = (rawFood: PrismaFoodWithPortions, language: string): PlannerFood => {
  const names = toLocalizedFoodNames(rawFood.name)
  const isEnriched = rawFood.enrichmentVersion >= FOOD_ENRICHMENT_VERSION
  const storedPortions: FoodPortion[] = rawFood.portions.map(({ unit, gramsPerUnit, isDefault, source }) => ({
    unit,
    gramsPerUnit,
    isDefault,
    source,
  }))

  if (isEnriched) {
    return {
      id: rawFood.id,
      name: resolveName(names, language),
      source: rawFood.source,
      category: rawFood.category,
      tags: rawFood.tags,
      nutriScore: rawFood.nutriScore,
      caloriesPer100g: rawFood.caloriesPer100g,
      proteinsPer100g: rawFood.proteinsPer100g,
      carbohydratesPer100g: rawFood.carbohydratesPer100g,
      fatsPer100g: rawFood.fatsPer100g,
      fibersPer100g: rawFood.fibersPer100g,
      portions: storedPortions,
    }
  }

  const { category, tags } = classifyFood({ ...rawFood, names })
  const catalogPortions = storedPortions.filter(portion => portion.source !== "REFERENCE")
  const referencePortions: FoodPortion[] = resolveReferenceFoodPortions({ names, category })
    .filter(portion => !catalogPortions.some(catalogPortion => catalogPortion.unit === portion.unit))
    .map(portion => ({ ...portion, isDefault: portion.isDefault && catalogPortions.length === 0, source: "REFERENCE" }))

  return {
    id: rawFood.id,
    name: resolveName(names, language),
    source: rawFood.source,
    category,
    tags,
    nutriScore: rawFood.nutriScore,
    caloriesPer100g: rawFood.caloriesPer100g,
    proteinsPer100g: rawFood.proteinsPer100g,
    carbohydratesPer100g: rawFood.carbohydratesPer100g,
    fatsPer100g: rawFood.fatsPer100g,
    fibersPer100g: rawFood.fibersPer100g,
    portions: [...catalogPortions, ...referencePortions],
  }
}
