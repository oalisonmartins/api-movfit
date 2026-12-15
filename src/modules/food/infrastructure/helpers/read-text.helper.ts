import { UnknownRecord } from "../types/unknown-record.type"

export function readText(record: UnknownRecord, key: string): string | null {
  const value = record[key]

  if (typeof value !== "string") {
    return null
  }

  const trimmedValue = value.trim()

  return trimmedValue.length > 0 ? trimmedValue : null
}
