import type { HydrationLogGoalInput } from "./hydration-log-goal.type"

export interface UpdateHydrationLogGoalInput extends HydrationLogGoalInput {
  id: string
  userId: string
}

export interface MarkHydrationClimateNotifiedInput {
  id: string
  userId: string
  notifiedAt: Date
}
