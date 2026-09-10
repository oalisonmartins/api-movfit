import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { NotificationService } from "src/modules/notification/application/services/notification.service"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"

@Injectable()
export class CheckWeightRemindersUseCase {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly userRepository: UserRepository,
  ) {}

  async execute() {
    const users = await this.userRepository.findManyWithLastWeightLog()

    const now = new Date()

    for (const user of users) {
      const timezone = user.profile?.timezone
      const locale = user.profile?.locale

      if (!timezone || !locale) {
        throw new IncompleteAccountError()
      }

      const parts = new Intl.DateTimeFormat(locale, {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(now)

      const hour = Number(parts.find(part => part.type === "hour")?.value)
      const minute = Number(parts.find(part => part.type === "minute")?.value)

      if (hour !== 6 || minute !== 0) {
        continue // Skip to next user
      }

      const lastWeightLog = user.weightLogs[0]

      // If user has never logged her weight:
      if (!lastWeightLog) {
        const wasNotificated = this.notificationService.notify(user.id, {
          type: "weight-log-notification",
          data: {
            message: "Está na hora de informar seu peso!",
          },
        })

        if (wasNotificated) {
          // Mark weight remider as sent:
          await this.userRepository.markWeightReminderSent(user.id, now)
          continue
        }
      }

      const differenceSinceLastWeightLog = now.getTime() - lastWeightLog.date.getTime()
      const daysPassedSinceLastWeightLog = differenceSinceLastWeightLog / (1000 * 60 * 60 * 24)
      const daysSinceLastReminder = user.lastWeightReminderSentAt
        ? (now.getTime() - user.lastWeightReminderSentAt.getTime()) / (1000 * 60 * 60 * 24)
        : Number.POSITIVE_INFINITY

      // If has not passed 15 days since last weight log:
      if (daysPassedSinceLastWeightLog < 15 || daysSinceLastReminder < 15) {
        continue
      }

      const wasNotificated = this.notificationService.notify(user.id, {
        type: "weight-log-notification",
        data: {
          message: "Está na hora de informar seu peso!",
        },
      })

      if (wasNotificated) {
        await this.userRepository.markWeightReminderSent(user.id, now)
      }
    }
  }
}
