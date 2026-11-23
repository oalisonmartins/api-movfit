/**
 * Versão das regras de classificação e de medidas caseiras. Ao mudar as regras, aumente o número: o enriquecimento
 * agendado reclassifica todo alimento com versão menor.
 */
export const FOOD_ENRICHMENT_VERSION = 1

export const FOOD_ENRICHMENT_BATCH_SIZE = 200

/** Limite por execução, para uma rodada não segurar o banco por muito tempo. */
export const FOOD_ENRICHMENT_MAX_FOODS_PER_RUN = 2_000
