import type { User, WeightLog } from "generated/prisma/client"
import type { UserUpdateInput } from "generated/prisma/models"
import { Profile } from "src/modules/profile/domain/entities/profile.entity"
import type { CreateUserInput } from "../../application/types/create-user.type"

export abstract class UserRepository {
  abstract create(input: CreateUserInput): Promise<User>
  abstract findOneById(userId: string): Promise<User | null>
  abstract findOneByEmail(email: string): Promise<User | null>
  abstract update(userId: string, input: UserUpdateInput): Promise<User>
  abstract findManyWithLastWeightLog(): Promise<(User & { weightLogs: WeightLog[] } & { profile: Profile | null })[]>
  abstract markWeightReminderSent(userId: string, sentAt: Date): Promise<void>
}
