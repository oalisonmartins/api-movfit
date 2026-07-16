import type { HydrationEntry } from "generated/prisma/client";

import type { AddHydrationEntryInput } from "../../application/types/add-hydration-entry.type";

export abstract class HydrationEntryRepository {
  abstract create(userId: string, input: AddHydrationEntryInput): Promise<HydrationEntry>;

  abstract findMany(hydrationLogId: string, userId: string): Promise<HydrationEntry[]>;
}
