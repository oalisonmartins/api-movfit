import { Injectable } from "@nestjs/common"
import { NutritionEntryWithFood } from "../entities/nutrition-entry.entity"
import { CreateNutritionEntryInput, CreateNutritionEntryOutput } from "./types/create-nutrition-entry.type"
import { FindManyNutritionEntriesInput } from "./types/find-many-nutrition-entries.type"

@Injectable()
export abstract class NutritionEntryRepository {
  abstract create(input: CreateNutritionEntryInput): Promise<CreateNutritionEntryOutput>
  abstract findMany(input: FindManyNutritionEntriesInput): Promise<NutritionEntryWithFood[]>
}
