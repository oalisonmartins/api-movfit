import type { Prisma } from "generated/prisma/client"
import type { FoodNutrition, GenericFood, GenericFoodNames } from "../../domain/repositories/types/generic-food.type"

interface RawGenericFood extends FoodNutrition {
  externalId: string | null
  name: Prisma.JsonValue
}

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(item => typeof item === "string")

/** Lê a coluna `name` de um alimento médio (`{ pt: [...], en, es }`); devolve `null` se ela não tiver esse formato. */
export const toGenericFood = ({ externalId, name, ...nutrition }: RawGenericFood): GenericFood | null => {
  if (!externalId || name === null || typeof name !== "object" || Array.isArray(name)) return null

  const { pt, en, es } = name

  if (!isStringArray(pt) || typeof en !== "string" || typeof es !== "string") return null

  return { externalId, names: { pt, en, es }, ...nutrition }
}

export const toGenericFoodNamesJson = (names: GenericFoodNames): Prisma.InputJsonObject => ({
  pt: names.pt,
  en: names.en,
  es: names.es,
})
