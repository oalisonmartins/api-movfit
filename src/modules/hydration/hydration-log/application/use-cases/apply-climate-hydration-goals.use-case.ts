import { tz } from "@date-fns/tz"
import { Injectable, Logger } from "@nestjs/common"
import { getHours, subDays } from "date-fns"
import { NotificationPublisher } from "src/modules/notification/domain/contracts/notification-publisher.contract"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { ACTIVE_LOCATION_WINDOW_IN_DAYS } from "src/modules/weather/domain/constants/weather-refresh.constant"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { HydrationLogRepository } from "../../domain/repositories/hydration-log.repository"
import {
  DEFAULT_HYDRATION_CLIMATE_LANGUAGE,
  HYDRATION_CLIMATE_MESSAGES_BY_LANGUAGE,
  HYDRATION_CLIMATE_NOTIFICATION_END_HOUR,
  HYDRATION_CLIMATE_NOTIFICATION_START_HOUR,
  HYDRATION_CLIMATE_NOTIFICATION_TYPE,
} from "../constants/hydration-climate-notification.constant"
import { HydrationLogService } from "../services/hydration-log.service"
import { formatHydrationAmount } from "../utils/format-hydration-amount.util"

/**
 * Aplica o clima do dia na meta de água de quem tem localização (sem esperar a pessoa abrir a tela) e avisa
 * quando o calor aumentou a meta. O ajuste fica fixo no registro do dia; o aviso sai uma vez, só com conexão aberta.
 */
@Injectable()
export class ApplyClimateHydrationGoalsUseCase {
  private readonly logger = new Logger(ApplyClimateHydrationGoalsUseCase.name)

  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly hydrationLogRepository: HydrationLogRepository,
    private readonly hydrationLogService: HydrationLogService,
    private readonly notificationPublisher: NotificationPublisher,
  ) {}

  async execute(): Promise<void> {
    const now = new Date()
    const profiles = await this.profileRepository.findManyWithRecentLocation(
      subDays(now, ACTIVE_LOCATION_WINDOW_IN_DAYS),
    )

    for (const profile of profiles) {
      const localHour = getHours(now, { in: tz(profile.timezone) })

      if (
        localHour < HYDRATION_CLIMATE_NOTIFICATION_START_HOUR ||
        localHour >= HYDRATION_CLIMATE_NOTIFICATION_END_HOUR
      ) {
        continue
      }

      try {
        await this.applyForProfile(profile, now)
      } catch (error) {
        this.logger.warn(
          `Falha ao aplicar o clima na meta de água de ${profile.userId}`,
          error instanceof Error ? error.stack : error,
        )
      }
    }
  }

  private async applyForProfile(profile: Profile, now: Date): Promise<void> {
    const todayLog = await this.hydrationLogRepository.findOneByDate({
      userId: profile.userId,
      date: getTodayInTimezone(profile.timezone),
    })

    const isAlreadyHandled =
      todayLog !== null &&
      todayLog.climateAdjustmentInMl !== null &&
      (todayLog.climateAdjustmentInMl === 0 || todayLog.climateNotifiedAt !== null)

    if (isAlreadyHandled) return

    const hydrationLog = await this.hydrationLogService.findOrCreateToday({
      userId: profile.userId,
      timezone: profile.timezone,
    })

    if ((hydrationLog.climateAdjustmentInMl ?? 0) <= 0 || hydrationLog.climateNotifiedAt !== null) return

    const buildMessage =
      HYDRATION_CLIMATE_MESSAGES_BY_LANGUAGE[profile.language] ??
      HYDRATION_CLIMATE_MESSAGES_BY_LANGUAGE[DEFAULT_HYDRATION_CLIMATE_LANGUAGE]

    const isDelivered = this.notificationPublisher.notify(profile.userId, {
      type: HYDRATION_CLIMATE_NOTIFICATION_TYPE,
      data: {
        message: buildMessage(
          formatHydrationAmount({
            amountInMl: hydrationLog.dailyGoalInMl,
            unitSystem: profile.unitSystem,
            language: profile.language,
          }),
        ),
      },
    })

    if (isDelivered) {
      await this.hydrationLogRepository.markClimateNotified({
        id: hydrationLog.id,
        userId: hydrationLog.userId,
        notifiedAt: now,
      })
    }
  }
}
