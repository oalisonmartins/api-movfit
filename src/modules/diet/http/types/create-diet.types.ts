import type { DietGoal } from "generated/prisma/enums";

export type CreateDietRepositoryInput = {
  userId: string;
  macroTargetId: string;
  goal: DietGoal;
  totalCaloriesInKcal: number;
  totalProteinsInGrams: number;
  totalCarbsInGrams: number;
  totalFatsInGrams: number;
};

export type CreateDietInput = {
  goal: DietGoal;
  meals: {
    name: string;
    scheduledTimeInSeconds: number;
    foods: {
      foodId: string;
      amountInGrams: number;
    }[];
  }[];
};

export type CreateDietOutput = {
  id: string;
  goal: DietGoal;
  totalCaloriesInKcal: number;
  totalProteinsInGrams: number;
  totalCarbsInGrams: number;
  totalFatsInGrams: number;
};
