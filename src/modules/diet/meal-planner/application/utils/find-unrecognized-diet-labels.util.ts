import { hasAnyFoodTerm, normalizeFoodName } from "src/modules/food/application/utils/normalize-food-name.util"
import { DIET_LABEL_RULES } from "./diet-label-rules.constant"

/** Rótulos de alergia ou restrição que nenhuma regra reconhece: o planejador não os aplica e o app deve avisar. */
export const findUnrecognizedDietLabels = (allergies: readonly string[], restrictions: readonly string[]): string[] =>
  [...allergies, ...restrictions].filter(label => {
    const normalizedLabel = normalizeFoodName(label)

    return !DIET_LABEL_RULES.some(rule => hasAnyFoodTerm(normalizedLabel, rule.terms))
  })
