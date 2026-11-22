const PREFIX_WILDCARD = "*"

/** Minúsculas, sem acentos e com pontuação trocada por espaço: "Pão, trigo, francês" → "pao trigo frances". */
export const normalizeFoodName = (name: string): string =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const termPatternCache = new Map<string, RegExp>()

const toTermPattern = (term: string): RegExp => {
  const cached = termPatternCache.get(term)

  if (cached) return cached

  const isPrefix = term.endsWith(PREFIX_WILDCARD)
  const body = escapeRegExp(normalizeFoodName(isPrefix ? term.slice(0, -1) : term))
  // Palavra ou expressão inteira (aceitando plural em "s"/"es"); termos terminados em "*" casam por prefixo.
  const pattern = new RegExp(isPrefix ? `(^|[^a-z])${body}` : `(^|[^a-z])${body}(s|es)?($|[^a-z])`)

  termPatternCache.set(term, pattern)

  return pattern
}

/**
 * Indica se o nome normalizado contém algum dos termos. Por padrão o termo precisa ser uma palavra (ou expressão)
 * inteira; com "*" no fim, basta o começo da palavra (ex.: "bovin*" casa "bovina" e "bovino").
 */
export const hasAnyFoodTerm = (normalizedName: string, terms: readonly string[]): boolean =>
  terms.some(term => toTermPattern(term).test(normalizedName))
