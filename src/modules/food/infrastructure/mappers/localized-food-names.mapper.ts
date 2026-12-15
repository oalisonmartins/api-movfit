import type { Prisma } from "generated/prisma/client"

export class LocalizedFoodNamesMapper {
  static toLocalizedFoodNames(rawNames: Prisma.JsonValue): Record<string, string> {
    if (rawNames === null || typeof rawNames !== "object" || Array.isArray(rawNames)) {
      return {}
    }

    return Object.fromEntries(
      Object.entries(rawNames).flatMap(([language, value]) => {
        const name = Array.isArray(value) ? value[0] : value
        return typeof name === "string" && name.length > 0 ? [[language, name]] : []
      }),
    )
  }
}
