import type { GenericFood, TacoVarietyFood } from "./types/generic-food.type"

export abstract class GenericFoodRepository {
  abstract findTacoVarieties(externalIds: string[]): Promise<TacoVarietyFood[]>
  abstract findAll(): Promise<GenericFood[]>
  abstract saveMany(foods: GenericFood[]): Promise<void>
}
