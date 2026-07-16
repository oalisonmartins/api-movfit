import { Injectable } from "@nestjs/common";
import { NutritionEntry } from "generated/prisma/client";
import { NutritionEntryWhereInput } from "generated/prisma/models";
import { CreateNutritionEntryInput } from "src/modules/nutrition/nutrition-entry/application/types/create-nutrition-entry.type";
import { NutritionEntryWithFood } from "src/modules/nutrition/nutrition-entry/application/types/entry-with-food.types";

@Injectable()
export abstract class NutritionEntryRepository {
  abstract create(userId: string, input: CreateNutritionEntryInput): Promise<NutritionEntryWithFood>;
  abstract findManyWhere(input: NutritionEntryWhereInput): Promise<NutritionEntry[]>;
}
