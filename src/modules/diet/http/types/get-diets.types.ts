import type { DietGoal } from "generated/prisma/enums";

export interface GetDietsOutput {
  diets: {
    id: string;
    goal: DietGoal;
    isActive: boolean;
    totalCaloriesInKcal: number;
    totalProteinsInGrams: number;
    totalCarbsInGrams: number;
    totalFatsInGrams: number;
    updatedAt: Date;
    createdAt: Date;
  }[];
}
