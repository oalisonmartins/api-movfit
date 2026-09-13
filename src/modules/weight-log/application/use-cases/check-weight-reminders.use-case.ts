import { Injectable, Logger } from "@nestjs/common"
import { NotificationService } from "src/modules/notification/application/services/notification.service"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"

const REMINDER_START_HOUR = 6
const REMINDER_INTERVAL_IN_DAYS = 15
const MS_PER_DAY = 1000 * 60 * 60 * 24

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
        this.logger.warn(`Usuário ${user.id} sem timezone/locale, lembrete de peso ignorado.`)
        continue
      }

      const parts = new Intl.DateTimeFormat(locale, {
        timeZone: timezone,
        hour: "2-digit",
        hour12: false,
      }).formatToParts(now)

      const hour = Number(parts.find(part => part.type === "hour")?.value)

      // A partir do horário inicial o cron tenta a cada minuto até conseguir
      // entregar (o usuário precisa estar conectado via SSE).
      if (hour < REMINDER_START_HOUR) {
        continue
      }

      const daysSinceLastReminder = user.lastWeightReminderSentAt
        ? (now.getTime() - user.lastWeightReminderSentAt.getTime()) / MS_PER_DAY
        : Number.POSITIVE_INFINITY

      if (daysSinceLastReminder < REMINDER_INTERVAL_IN_DAYS) {
        continue
      }

      if (user.weightLog) {
        const daysSinceLastWeightLog = (now.getTime() - user.weightLog.date.getTime()) / MS_PER_DAY

        if (daysSinceLastWeightLog < REMINDER_INTERVAL_IN_DAYS) {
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
