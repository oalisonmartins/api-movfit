import type { CreateUserInput } from "../../application/types/create-user.type"
import type { User } from "../entities/user.entity"
import type { CompleteOnboardingInput } from "./types/complete-onboarding-input.type"
import type { UserDataExport } from "./types/user-data-export.type"
import type { UserWithLastWeightLog } from "./types/user-with-last-weight-log.type"

export abstract class UserRepository {
  abstract create(input: CreateUserInput): Promise<User>
  abstract findOneById(userId: string): Promise<User | null>
  abstract findOneByEmail(email: string): Promise<User | null>
  abstract completeOnboarding(input: CompleteOnboardingInput): Promise<void>
  abstract markOnboardingAsCompleted(userId: string): Promise<void>
  abstract changePassword(userId: string, newPassword: string): Promise<User>
  abstract findManyWithLastWeightLog(): Promise<UserWithLastWeightLog[]>
  abstract markWeightReminderSent(userId: string, sentAt: Date): Promise<void>
  abstract delete(userId: string): Promise<void>
  abstract findDataExport(userId: string): Promise<UserDataExport | null>
}
