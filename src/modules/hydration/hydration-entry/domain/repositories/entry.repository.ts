import { HydrationEntry } from 'generated/prisma/client'

export abstract class HydrationEntryRepository {
  abstract create(
    userId: string,
    input: { amountInMl: number; hydrationLogId: string },
  ): Promise<HydrationEntry>
  abstract findMany(hydrationLogId: string, userId: string): Promise<HydrationEntry[]>
}
