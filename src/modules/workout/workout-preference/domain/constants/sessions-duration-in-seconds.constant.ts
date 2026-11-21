import type { SessionsDuration } from "../enums/sessions-duration.enum"

export const SESSIONS_DURATION_IN_SECONDS: Record<SessionsDuration, number> = {
  SHORT: 2400,
  MEDIUM: 4200,
  LONG: 6000,
}
