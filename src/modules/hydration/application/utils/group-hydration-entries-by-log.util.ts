import type { HydrationEntry } from "src/modules/hydration/hydration-entry/domain/entities/hydration-entry.entity"

/** Agrupa as entradas por registro do dia, mantendo a ordem dos registros e a das entradas. */
export const groupHydrationEntriesByLog = (hydrationLogIds: string[], hydrationEntries: HydrationEntry[]) => {
  const entriesByLog = new Map<string, HydrationEntry[]>(hydrationLogIds.map(id => [id, []]))

  for (const hydrationEntry of hydrationEntries) {
    entriesByLog.get(hydrationEntry.hydrationLogId)?.push(hydrationEntry)
  }

  return entriesByLog
}
