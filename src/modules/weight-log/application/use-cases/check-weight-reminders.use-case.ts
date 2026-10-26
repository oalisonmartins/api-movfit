import { tz } from "@date-fns/tz"
import { Injectable, Logger } from "@nestjs/common"
import { differenceInDays, getHours } from "date-fns"
import { NotificationService } from "src/modules/notification/application/services/notification.service"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"

const REMINDER_START_HOUR = 6
const REMINDER_INTERVAL_IN_DAYS = 15

@Injectable()
export class CheckWeightRemindersUseCase {
  private readonly logger = new Logger(CheckWeightRemindersUseCase.name)

  constructor(
    private readonly notificationService: NotificationService,
    private readonly userRepository: UserRepository,
  ) {}

  async execute() {
    const users = await this.userRepository.findManyWithLastWeightLog()

    const now = new Date()

    for (const user of users) {
      const { timezone, locale } = user

      if (!timezone || !locale) {
        this.logger.warn(`Inconsistência no usuário ${user.id}. Não completou o onboarding.`)
        continue
      }

      if (getHours(now, { in: tz(timezone) }) < REMINDER_START_HOUR) {
        continue
      }

      const daysSinceLastReminder = user.lastWeightReminderSentAt
        ? differenceInDays(now, user.lastWeightReminderSentAt)
        : Number.POSITIVE_INFINITY

      if (daysSinceLastReminder < REMINDER_INTERVAL_IN_DAYS) {
        continue
      }

      if (user.weightLog) {
        if (differenceInDays(now, user.weightLog.date) < REMINDER_INTERVAL_IN_DAYS) {
          continue
        }
      }

      const wasNotified = this.notificationService.notify(user.id, {
        type: "weight-log-notification",
        data: {
          message: "Está na hora de informar seu peso!",
        },
      })

      if (wasNotified) {
        await this.userRepository.markWeightReminderSent(user.id, now)
      }
    }
  }
}
