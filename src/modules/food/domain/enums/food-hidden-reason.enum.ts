/**
 * Por que um alimento não aparece na busca nem nas sugestões. Ocultar não apaga: dietas e registros antigos que usam o
 * alimento continuam funcionando.
 */
export const FOOD_HIDDEN_REASONS = [
  /** Ingrediente de preparo (carne crua, arroz cru): ninguém registra o que comeu assim. */
  "RAW_INGREDIENT",
  /** Pouco usado no dia a dia (misturas em pó, temperos, frutas e peixes muito regionais). */
  "UNCOMMON",
  /** Sem dados nutricionais na tabela de origem (tudo zerado). */
  "NO_NUTRITION_DATA",
  /** Variedade unificada em um alimento médio (ex.: maçã Fuji e Argentina → maçã). */
  "MERGED_VARIETY",
] as const

export type FoodHiddenReason = (typeof FOOD_HIDDEN_REASONS)[number]
