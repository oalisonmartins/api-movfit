import { CreateHydrationEntryData } from "../../application/types/create-hydration-entry.type"
import { HydrationEntry } from "../entities/hydration-entry.entity"

export abstract class HydrationEntryRepository {
  abstract create(userId: string, data: CreateHydrationEntryData): Promise<HydrationEntry>
  abstract findMany(hydrationLogId: string, userId: string): Promise<HydrationEntry[]>
}
