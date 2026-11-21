import { tz } from "@date-fns/tz"
import { Injectable } from "@nestjs/common"
import { differenceInCalendarDays, differenceInDays, getHours } from "date-fns"
import { NotificationPublisher } from "src/modules/notification/domain/contracts/notification-publisher.contract"
import type { UserWithLastWeightLog } from "src/modules/user/domain/repositories/types/user-with-last-weight-log.type"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import {
  DEFAULT_WEIGHT_REMINDER_LANGUAGE,
  WEIGHT_REMINDER_INTERVAL_IN_DAYS,
  WEIGHT_REMINDER_MESSAGES_BY_LANGUAGE,
  WEIGHT_REMINDER_NOTIFICATION_TYPE,
  WEIGHT_REMINDER_START_HOUR,
} from "../constants/weight-reminder.constant"

interface ShouldRemindInput {
  userWithLastWeightLog: UserWithLastWeightLog
  now: Date
}

@Injectable()
export class CheckWeightRemindersUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly notificationPublisher: NotificationPublisher,
  ) {}

  async execute(): Promise<void> {
    const now = new Date()
    const usersWithLastWeightLog = await this.userRepository.findManyWithLastWeightLog()

    for (const userWithLastWeightLog of usersWithLastWeightLog) {
      const { user, profile } = userWithLastWeightLog

      if (profile === null || !this.shouldRemind({ userWithLastWeightLog, now })) {
        continue
      }

      const isDelivered = this.notificationPublisher.notify(user.id, {
        type: WEIGHT_REMINDER_NOTIFICATION_TYPE,
        data: {
          message:
            WEIGHT_REMINDER_MESSAGES_BY_LANGUAGE[profile.language] ??
            WEIGHT_REMINDER_MESSAGES_BY_LANGUAGE[DEFAULT_WEIGHT_REMINDER_LANGUAGE],
        },
      })

      if (isDelivered) {
        await this.userRepository.markWeightReminderSent(user.id, now)
      }
    }
  }

  private shouldRemind({ userWithLastWeightLog, now }: ShouldRemindInput): boolean {
    const { user, profile, weightLog } = userWithLastWeightLog

    if (profile === null) {
      return false
    }

    if (getHours(now, { in: tz(profile.timezone) }) < WEIGHT_REMINDER_START_HOUR) {
      return false
    }

    if (
      user.lastWeightReminderSentAt !== null &&
      differenceInDays(now, user.lastWeightReminderSentAt) < WEIGHT_REMINDER_INTERVAL_IN_DAYS
    ) {
      return false
    }

    if (weightLog === null) {
      return true
    }

    const daysSinceLastWeightLog = differenceInCalendarDays(getTodayInTimezone(profile.timezone), weightLog.date, {
      in: tz("UTC"),
    })

    return daysSinceLastWeightLog >= WEIGHT_REMINDER_INTERVAL_IN_DAYS
  }
}
