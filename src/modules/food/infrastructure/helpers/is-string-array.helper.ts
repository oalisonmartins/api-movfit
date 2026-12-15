import { isTypeofString } from "./is-typeof-string.helper"

export function isStringArray(value: unknown): value is string[] {
  if (Array.isArray(value) && value.every(isTypeofString)) {
    return true
  }
  return false
}
