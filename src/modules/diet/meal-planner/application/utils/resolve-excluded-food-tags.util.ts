import type { DietType } from "src/modules/diet/diet-preference/domain/enums/diet-type.enum"
import { hasAnyFoodTerm, normalizeFoodName } from "src/modules/food/application/utils/normalize-food-name.util"
import type { FoodTag } from "src/modules/food/domain/enums/food-tag.enum"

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

/**
 * Alergias e restrições são texto livre (o app envia rótulos como "Frutos do mar" ou "Sem lactose"). Cada regra
 * reconhece o rótulo em português, inglês ou espanhol e o converte nos marcadores de alimento a evitar.
 */
const ALLERGY_RULES: ReadonlyArray<{ terms: string[]; tags: FoodTag[] }> = [
  { terms: ["amendoim", "peanut*", "mani", "cacahuete*"], tags: ["CONTAINS_PEANUT"] },
  {
    terms: ["frutos do mar", "peixe*", "camarao", "marisco*", "seafood", "fish", "shellfish", "pescado*"],
    tags: ["CONTAINS_FISH_OR_SEAFOOD"],
  },
  { terms: ["ovo*", "egg*", "huevo*"], tags: ["CONTAINS_EGG"] },
  { terms: ["soja", "soy*"], tags: ["CONTAINS_SOY"] },
  {
    terms: ["castanha*", "nozes", "oleaginosa*", "tree nut*", "nut*", "nuez", "nueces", "frutos secos"],
    tags: ["CONTAINS_TREE_NUTS"],
  },
  { terms: ["leite", "lacteo*", "milk", "dairy", "leche"], tags: ["CONTAINS_MILK"] },
  { terms: ["gluten", "trigo", "wheat"], tags: ["CONTAINS_GLUTEN"] },
]

const RESTRICTION_RULES: ReadonlyArray<{ terms: string[]; tags: FoodTag[] }> = [
  { terms: ["lactose", "lactosa"], tags: ["CONTAINS_LACTOSE"] },
  { terms: ["gluten"], tags: ["CONTAINS_GLUTEN"] },
  { terms: ["acucar", "sugar", "azucar"], tags: ["HIGH_SUGAR"] },
  { terms: ["sodio", "sodium", "sal", "salt"], tags: ["HIGH_SODIUM"] },
  { terms: ["carne vermelha", "red meat", "carne roja"], tags: ["CONTAINS_RED_MEAT"] },
  { terms: ["vegano", "vegan"], tags: ["ANIMAL_ORIGIN"] },
  { terms: ["vegetariano", "vegetarian"], tags: ["CONTAINS_MEAT", "CONTAINS_FISH_OR_SEAFOOD"] },
]

const resolveTagsFromLabels = (labels: readonly string[], rules: typeof ALLERGY_RULES): FoodTag[] =>
  labels.flatMap(label => {
    const normalizedLabel = normalizeFoodName(label)

    return rules.filter(rule => hasAnyFoodTerm(normalizedLabel, rule.terms)).flatMap(rule => rule.tags)
  })

/** Marcadores de alimento que a pessoa não deve receber, pelo tipo de dieta, alergias e restrições. */
export const resolveExcludedFoodTags = ({
  dietType,
  allergies,
  restrictions,
}: ResolveExcludedFoodTagsInput): FoodTag[] => {
  const tags = new Set<FoodTag>([
    ...(TAGS_EXCLUDED_BY_DIET_TYPE[dietType] ?? []),
    ...resolveTagsFromLabels(allergies, ALLERGY_RULES),
    ...resolveTagsFromLabels(restrictions, RESTRICTION_RULES),
  ])

  return [...tags].sort()
}
