import { HydrationEntry } from "../entities/hydration-entry.entity"
import { CreateHydrationEntryInput } from "./types/create-hydration-entry.type"
import { DeleteHydrationEntryInput } from "./types/delete-hydration-entry.type"
import { FindManyHydrationEntryInput } from "./types/find-many-hydration-entry.type"
import { FindOneHydrationEntryInput } from "./types/find-one-hydration-entry.type"
import { UpdateHydrationEntryInput } from "./types/update-hydration-entry.type"

export abstract class HydrationEntryRepository {
  abstract create(input: CreateHydrationEntryInput): Promise<HydrationEntry>
  abstract delete(input: DeleteHydrationEntryInput): Promise<HydrationEntry>
  abstract update(input: UpdateHydrationEntryInput): Promise<HydrationEntry>

  abstract findOne(input: FindOneHydrationEntryInput): Promise<HydrationEntry | null>
  abstract findMany(input: FindManyHydrationEntryInput): Promise<HydrationEntry[]>
}
