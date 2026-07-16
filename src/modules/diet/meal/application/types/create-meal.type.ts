import type { MealFood } from "../../domain/entities/meal-food.entity";

export type CreateMealInput = {
  userId: string;
  dietId: string;
  scheduledTimeInSeconds: number;
  name: string;
  totalcaloriesInKcal: number;
  totalcarbsInGrams: number;
  totalproteinsInGrams: number;
  totalfatsInGrams: number;
  foods: Omit<MealFood, "id">[];
};
