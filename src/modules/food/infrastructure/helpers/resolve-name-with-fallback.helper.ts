import { Food as PrismaFood } from "generated/prisma/client"
import { FALLBACK_NAME_LANGUAGES } from "../constants/prisma-food.constant"

export function resolveNameWithFallback(food: PrismaFood, language: string): string {
  const names = food.name

  if (names === null || typeof names !== "object" || Array.isArray(names)) {
    return ""
  }

  for (const candidateLanguage of [language, ...FALLBACK_NAME_LANGUAGES]) {
    const rawValue = names[candidateLanguage]
    const resolvedName = Array.isArray(rawValue) ? rawValue[0] : rawValue

    if (typeof resolvedName === "string" && resolvedName.length > 0) {
      return resolvedName
    }
  }

  return ""
}
