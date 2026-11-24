import { tz } from "@date-fns/tz"
import { Injectable, Logger } from "@nestjs/common"
import { getHours, subDays } from "date-fns"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { ACTIVE_LOCATION_WINDOW_IN_DAYS } from "src/modules/weather/domain/constants/weather-refresh.constant"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { HydrationLogRepository } from "../../domain/repositories/hydration-log.repository"
import { HYDRATION_CLIMATE_END_HOUR, HYDRATION_CLIMATE_START_HOUR } from "../constants/hydration-climate.constant"
import { HydrationLogService } from "../services/hydration-log.service"

@Injectable()
export class ApplyClimateHydrationGoalsUseCase {
  private readonly logger = new Logger(ApplyClimateHydrationGoalsUseCase.name)

  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly hydrationLogRepository: HydrationLogRepository,
    private readonly hydrationLogService: HydrationLogService,
  ) {}

  async execute(): Promise<void> {
    const now = new Date()
    const profiles = await this.profileRepository.findManyWithRecentLocation(
      subDays(now, ACTIVE_LOCATION_WINDOW_IN_DAYS),
    )

    for (const profile of profiles) {
      const localHour = getHours(now, { in: tz(profile.timezone) })

      if (localHour < HYDRATION_CLIMATE_START_HOUR || localHour >= HYDRATION_CLIMATE_END_HOUR) {
        continue
      }

      try {
        await this.applyForProfile(profile)
      } catch (error) {
        this.logger.warn(
          `Falha ao aplicar o clima na meta de água de ${profile.userId}`,
          error instanceof Error ? error.stack : error,
        )
      }
    }
  }

  private async applyForProfile(profile: Profile): Promise<void> {
    const todayLog = await this.hydrationLogRepository.findOneByDate({
      userId: profile.userId,
      date: getTodayInTimezone(profile.timezone),
    })

    if (todayLog !== null && todayLog.climateAdjustmentInMl !== null) {
      return
    }

    await this.hydrationLogService.findOrCreateToday({
      userId: profile.userId,
      timezone: profile.timezone,
    })
  }
}
