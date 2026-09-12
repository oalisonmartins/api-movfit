import { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { WeightLog } from "src/modules/weight-log/domain/entities/weight-log.entity"
import { User } from "../../domain/entities/user.entity"

interface UserWithLastWeightLogHttpInput {
  user: User
  profile: Profile
  weightLog: WeightLog
}

export type UserWithLastWeightLogHttpOutput = ReturnType<typeof UserWithLastWeightLogPresenter.toHttp>

export class UserWithLastWeightLogPresenter {
  static toHttp({ user, profile, weightLog }: UserWithLastWeightLogHttpInput) {
    return {
      id: user.id,
      name: user.id,
      email: user.id,
      lastWeightReminderSentAt: user.lastWeightReminderSentAt,
      timezone: profile.timezone,
      locale: profile.locale,
      weightLog: {
        id: weightLog.id,
        weightInKg: weightLog.weightInKg,
        date: weightLog.date,
      },
    }
  }
}
