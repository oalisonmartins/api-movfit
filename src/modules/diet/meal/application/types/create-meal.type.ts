import { MealFood } from "../../domain/entities/meal-food.entity";

export type CreateMealInput = {
  userId: string;
  dietId: string;
  scheduledTimeInSeconds: number;
  name: string;
  totalCalorieInKcal: number;
  totalCarbInGrams: number;
  totalProteinInGrams: number;
  totalFatInGrams: number;
  foods: Omit<MealFood, "id">[];
};
