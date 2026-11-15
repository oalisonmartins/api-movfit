export class User {
  id: string
  name: string
  email: string
  passwordHash: string
  hasCompletedOnboarding: boolean
  lastWeightReminderSentAt: Date | null
  passwordChangedAt: Date | null
  createdAt: Date
  updatedAt: Date
}
