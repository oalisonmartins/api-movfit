import { hasAnyFoodTerm } from "src/modules/food/application/utils/has-any-food-term.util"
import { normalizeFoodName } from "src/modules/food/application/utils/normalize-food-name.util"
import { DIET_LABEL_RULES } from "../../constants/diet-label-rules.constant"

export const findUnrecognizedDietLabels = (allergies: readonly string[], restrictions: readonly string[]): string[] =>
  [...allergies, ...restrictions].filter(label => {
    const normalizedLabel = normalizeFoodName(label)

    return !DIET_LABEL_RULES.some(rule => hasAnyFoodTerm(normalizedLabel, rule.terms))
  })
