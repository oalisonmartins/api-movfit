export class User {
  id!: string
  name!: string
  email!: string
  passwordHash!: string | null
  hasCompletedOnboarding!: boolean
  passwordChangedAt!: Date | null
  createdAt!: Date
  updatedAt!: Date
}
