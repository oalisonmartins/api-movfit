import { escapeLikePattern } from "./escape-like-pattern.helper"

export function toSearchWords(name?: string): string[] {
  return (name ?? "").trim().split(/\s+/).filter(Boolean).map(escapeLikePattern)
}
