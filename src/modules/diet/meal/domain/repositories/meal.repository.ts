import { Meal as PrismaMeal } from "generated/prisma/client"
import { Meal } from "../entities/meal.entity"
import { CreateMealInput } from "./types/create-meal.type"
import { FindMealByIdInput } from "./types/find-meal-by-id.type"
import { FindMealsByDietIdInput } from "./types/find-meals-by-diet-id.type"
import { FindOneMealInput } from "./types/find-one-meal.type"

export abstract class MealRepository {
  abstract create(input: CreateMealInput): Promise<PrismaMeal>
  abstract findOne(input: FindOneMealInput): Promise<PrismaMeal | null>
  abstract findById(input: FindMealByIdInput): Promise<PrismaMeal | null>
  abstract findManyByDietId(input: FindMealsByDietIdInput): Promise<Meal[]>
}
