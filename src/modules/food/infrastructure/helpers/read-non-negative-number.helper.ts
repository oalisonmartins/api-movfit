import { UnknownRecord } from "../types/unknown-record.type"

export function readNonNegativeNumber(record: UnknownRecord, key: string): number | null {
  const value = record[key]
  const numericValue = typeof value === "string" ? Number(value) : value

  if (typeof numericValue !== "number" || !Number.isFinite(numericValue) || numericValue < 0) {
    return null
  }

  return numericValue
}
