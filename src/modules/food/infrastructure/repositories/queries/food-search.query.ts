import { Prisma } from "generated/prisma/client"

export interface FoodSearchQueryInput {
  language: string
  usdaLanguage: string
  localizedNames: Prisma.Sql
  searchWords: readonly string[]
  limit: number
  offset: number
}

export function buildFoodSearchQuery(input: FoodSearchQueryInput): Prisma.Sql {
  const { language, usdaLanguage, localizedNames, searchWords, limit, offset } = input
  const [firstWord] = searchWords

  const selectFoods = Prisma.sql`
    SELECT foods.*
    FROM "foods" AS foods
    CROSS JOIN LATERAL (SELECT ${localizedNames} AS names) AS loc
    CROSS JOIN LATERAL (SELECT loc.names ->> 0 AS name) AS display
  `

  const visibleFoods = Prisma.sql`
    WHERE foods.is_hidden = false
      AND (
        foods.name ? ${language}
        OR (foods.source = 'USDA' AND foods.name ? ${usdaLanguage})
      )
  `

  const languageOrder = Prisma.sql`(foods.name ? ${language}) DESC`
  const pagination = Prisma.sql`LIMIT ${limit} OFFSET ${offset}`

  if (!firstWord) {
    return Prisma.sql`
      ${selectFoods}
      ${visibleFoods}
      ORDER BY ${languageOrder}, display.name, foods.id
      ${pagination}
    `
  }

  const patterns = searchWords.map(word => Prisma.sql`unaccent(${`%${word}%`})`)

  return Prisma.sql`
    WITH search AS MATERIALIZED (
      SELECT ARRAY[${Prisma.join(patterns)}] AS patterns,
             unaccent(${`${firstWord}%`}) AS prefix
    )
    ${selectFoods}
    CROSS JOIN search
    ${visibleFoods}
      AND CASE
        -- Sem segundo elemento, basta testar o nome principal.
        WHEN loc.names -> 1 IS NULL THEN
          unaccent(display.name) ILIKE ALL (search.patterns)
        ELSE EXISTS (
          SELECT 1
          FROM jsonb_array_elements_text(loc.names) AS item(name)
          WHERE unaccent(item.name) ILIKE ALL (search.patterns)
        )
      END
    ORDER BY
      ${languageOrder},
      CASE WHEN unaccent(display.name) ILIKE search.prefix THEN 0 ELSE 1 END,
      length(display.name),
      display.name,
      foods.id
    ${pagination}
  `
}
