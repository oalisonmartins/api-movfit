import { UnknownRecord } from "../types/unknown-record.type"

export function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
