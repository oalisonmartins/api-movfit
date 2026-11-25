import type { GenericFood, TacoVarietyFood } from "./types/generic-food.type"

export abstract class GenericFoodRepository {
  /** Variedades da TACO pelo `externalId`; as que não estão no banco ficam de fora. */
  abstract findTacoVarieties(externalIds: string[]): Promise<TacoVarietyFood[]>
  abstract findAll(): Promise<GenericFood[]>
  /** Cria ou atualiza os alimentos médios; os alterados voltam para o enriquecimento (classificação e medidas). */
  abstract saveMany(foods: GenericFood[]): Promise<void>
}
