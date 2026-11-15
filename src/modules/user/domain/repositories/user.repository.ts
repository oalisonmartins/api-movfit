import type { User } from "generated/prisma/client"
import type { UserUpdateInput } from "generated/prisma/models"
import type { CreateUserInput } from "../../application/types/create-user.type"
import { UserWithLastWeightLogHttpOutput } from "../../http/presenters/user-with-last-weight-log.presenter"

export abstract class UserRepository {
  abstract create(input: CreateUserInput): Promise<User>
  abstract findOneById(userId: string): Promise<User | null>
  abstract findOneByEmail(email: string): Promise<User | null>
  abstract update(userId: string, input: UserUpdateInput): Promise<User>
  abstract changePassword(userId: string, newPassword: string): Promise<User>
  abstract findManyWithLastWeightLog(): Promise<UserWithLastWeightLogHttpOutput[]>
  abstract markWeightReminderSent(userId: string, sentAt: Date): Promise<void>
}
