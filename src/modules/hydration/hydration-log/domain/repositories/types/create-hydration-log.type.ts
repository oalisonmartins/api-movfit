import type { HydrationLogGoalInput } from "./hydration-log-goal.type"

export interface CreateHydrationLogInput {
  userId: string
  data: HydrationLogGoalInput & {
    date: Date
  }
}
