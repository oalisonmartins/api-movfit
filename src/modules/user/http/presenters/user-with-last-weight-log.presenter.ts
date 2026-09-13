import { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { WeightLog } from "src/modules/weight-log/domain/entities/weight-log.entity"
import { User } from "../../domain/entities/user.entity"

interface UserWithLastWeightLogHttpInput {
  user: User
  profile: Profile | null
  weightLog: WeightLog | null
}

export type UserWithLastWeightLogHttpOutput = ReturnType<typeof UserWithLastWeightLogPresenter.toHttp>

export class UserWithLastWeightLogPresenter {
  static toHttp({ user, profile, weightLog }: UserWithLastWeightLogHttpInput) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      lastWeightReminderSentAt: user.lastWeightReminderSentAt,
      timezone: profile?.timezone ?? null,
      locale: profile?.locale ?? null,
      weightLog: weightLog
        ? {
            id: weightLog.id,
            weightInKg: weightLog.weightInKg,
            date: weightLog.date,
          }
        : null,
    }
  }
}
