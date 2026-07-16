export interface CreateNutritionEntryInput {
  consumedAt: Date;
  amountConsumedInGrams: number;
  foodId: string;
  dietId: string;
  mealId: string;
}
