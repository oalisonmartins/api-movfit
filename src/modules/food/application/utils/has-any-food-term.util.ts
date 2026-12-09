import { normalizeFoodName } from "./normalize-food-name.util"

const PREFIX_WILDCARD = "*"

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const termPatternCache = new Map<string, RegExp>()

const toTermPattern = (term: string): RegExp => {
  const cached = termPatternCache.get(term)

  if (cached) return cached

  const isPrefix = term.endsWith(PREFIX_WILDCARD)
  const body = escapeRegExp(normalizeFoodName(isPrefix ? term.slice(0, -1) : term))
  const pattern = new RegExp(isPrefix ? `(^|[^a-z])${body}` : `(^|[^a-z])${body}(s|es)?($|[^a-z])`)

  termPatternCache.set(term, pattern)

  return pattern
}

export const hasAnyFoodTerm = (normalizedName: string, terms: readonly string[]): boolean =>
  terms.some(term => toTermPattern(term).test(normalizedName))
