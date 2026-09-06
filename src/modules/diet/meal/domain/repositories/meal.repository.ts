import { Meal } from "generated/prisma/client"
import { CreateMealInput } from "./types/create-meal.type"
import { FindOneMealInput } from "./types/find-one-meal.type"

export abstract class MealRepository {
  abstract create(input: CreateMealInput): Promise<Meal>
  abstract findOne(input: FindOneMealInput): Promise<Meal | null>
}
