export interface AddNutritionEntryInput {
  consumedAt: Date;
  amountConsumedInGrams: number;
  foodId: string;
  dietId?: string;
  mealId?: string;
}
