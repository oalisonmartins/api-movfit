export class Food {
  readonly id: string
  readonly name: string
  readonly coverImageUrl: string | null
  readonly isRecipe: boolean
  readonly description: string | null
  readonly caloriePer100gInKcal: number
  readonly proteinPer100gInGrams: number
  readonly carbPer100gInGrams: number
  readonly fatPer100gInGrams: number
}
