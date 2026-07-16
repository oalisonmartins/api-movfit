import type { FoodSource } from "generated/prisma/enums";

export type SaveFoodInput = {
  name: string;
  source: FoodSource;
  isRecipe?: boolean;
  description?: string;
  coverImageUrl?: string;
  caloriesPer100gInKcal: number;
  proteinsPer100gInGrams: number;
  carbsPer100gInGrams: number;
  fatsPer100gInGrams: number;
};

export type SaveFoodOutput = {
  id: string;
  name: string;
  source: FoodSource;
  isRecipe: boolean;
  description: string | null;
  coverImageUrl: string | null;
  caloriePer100gInKcal: number;
  proteinPer100gInGrams: number;
  carbPer100gInGrams: number;
  fatPer100gInGrams: number;
};
