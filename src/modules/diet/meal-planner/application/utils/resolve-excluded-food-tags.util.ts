import type { DietType } from "src/modules/diet/diet-preference/domain/enums/diet-type.enum"
import { hasAnyFoodTerm, normalizeFoodName } from "src/modules/food/application/utils/normalize-food-name.util"
import type { FoodTag } from "src/modules/food/domain/enums/food-tag.enum"
import { DIET_LABEL_RULES } from "./diet-label-rules.constant"

interface ResolveExcludedFoodTagsInput {
  dietType: DietType
  allergies: readonly string[]
  restrictions: readonly string[]
}

const TAGS_EXCLUDED_BY_DIET_TYPE: Partial<Record<DietType, FoodTag[]>> = {
  VEGAN: ["ANIMAL_ORIGIN"],
  VEGETARIAN: ["CONTAINS_MEAT", "CONTAINS_FISH_OR_SEAFOOD"],
  PESCATARIAN: ["CONTAINS_MEAT"],
}

const resolveTagsFromLabels = (labels: readonly string[]): FoodTag[] =>
  labels.flatMap(label => {
    const normalizedLabel = normalizeFoodName(label)

    return DIET_LABEL_RULES.filter(rule => hasAnyFoodTerm(normalizedLabel, rule.terms)).flatMap(rule => rule.tags)
  })

/** Marcadores de alimento que a pessoa não deve receber, pelo tipo de dieta, alergias e restrições. */
export const resolveExcludedFoodTags = ({
  dietType,
  allergies,
  restrictions,
}: ResolveExcludedFoodTagsInput): FoodTag[] => {
  const tags = new Set<FoodTag>([
    ...(TAGS_EXCLUDED_BY_DIET_TYPE[dietType] ?? []),
    ...resolveTagsFromLabels([...allergies, ...restrictions]),
  ])

  return [...tags].sort()
}
