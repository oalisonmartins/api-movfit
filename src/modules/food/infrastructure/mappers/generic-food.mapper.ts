import type { Prisma } from "generated/prisma/client"
import type { FoodNutrition, GenericFood, GenericFoodNames } from "../../domain/repositories/types/generic-food.type"
import { isStringArray } from "../helpers/is-string-array.helper"
import { isTypeofString } from "../helpers/is-typeof-string.helper"

interface RawGenericFood extends FoodNutrition {
  externalId: string | null
  name: Prisma.JsonValue
}

export class GenericFoodMapper {
  static toGenericFood({ externalId, name, ...nutrition }: RawGenericFood): GenericFood | null {
    if (!externalId || name === null || typeof name !== "object" || Array.isArray(name)) {
      return null
    }

    const { pt, en, es } = name

    if (!isStringArray(pt) || !isTypeofString(en) || !isTypeofString(es)) {
      return null
    }

    return {
      ...nutrition,
      externalId,
      names: { pt, en, es },
    }
  }

  static toGenericFoodNamesJson(names: GenericFoodNames): Prisma.InputJsonObject {
    return {
      pt: names.pt,
      en: names.en,
      es: names.es,
    }
  }
}
