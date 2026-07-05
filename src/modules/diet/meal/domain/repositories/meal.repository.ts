import { Meal } from "generated/prisma/client";

import { CreateMealInput } from "../../application/types/create-meal.type";

export abstract class MealRepository {
  abstract create(input: CreateMealInput): Promise<Meal>;
  abstract findOne(
    userId: string,
    scheduledTimeInSeconds: number
  ): Promise<Meal | null>;
}
