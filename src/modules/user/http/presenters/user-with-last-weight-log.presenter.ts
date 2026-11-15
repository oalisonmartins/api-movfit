import type { UserWithLastWeightLog } from "../../domain/repositories/types/user-with-last-weight-log.type"

export type UserWithLastWeightLogHttpOutput = ReturnType<typeof UserWithLastWeightLogPresenter.toHttp>

export class UserWithLastWeightLogPresenter {
  static toHttp({ user, profile, weightLog }: UserWithLastWeightLog) {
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
