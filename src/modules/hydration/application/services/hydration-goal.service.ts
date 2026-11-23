import { Injectable } from "@nestjs/common"
import { differenceInDays } from "date-fns"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { resolvePregnancyTrimester } from "src/modules/health-profile/application/utils/resolve-pregnancy-trimester.util"
import type { HealthProfile } from "src/modules/health-profile/domain/entities/health-profile.entity"
import type { ReproductiveStatus } from "src/modules/health-profile/domain/enums/reproductive-status.enum"
import { HealthProfileRepository } from "src/modules/health-profile/domain/repositories/health-profile.repository"
import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { toWeatherGridKey } from "src/modules/weather/application/utils/to-weather-grid-key.util"
import { ACTIVE_LOCATION_WINDOW_IN_DAYS } from "src/modules/weather/domain/constants/weather-refresh.constant"
import { WeatherRepository } from "src/modules/weather/domain/repositories/weather.repository"
import { isPlannedTrainingDay } from "src/modules/workout/workout-preference/application/utils/is-planned-training-day.util"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { CompletedWorkoutSessionRepository } from "src/modules/workout/workout-session/domain/repositories/completed-workout-session.repository"
import { addCalendarDays } from "src/shared/utils/add-calendar-days.util"
import { ageCalculator } from "src/shared/utils/age-calculator.util"
import { getDayStartInTimezone } from "src/shared/utils/get-day-start-in-timezone.util"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCalendarDayInTimezone } from "src/shared/utils/to-calendar-day-in-timezone.util"
import type {
  CalculateHydrationGoalsInput,
  FrozenClimate,
  HydrationDayGoal,
} from "../types/hydration-goal-service.type"
import { calculateHydrationGoal } from "../utils/calculate-hydration-goal.util"
import { resolveClimateHydrationAdjustment } from "../utils/resolve-climate-hydration-adjustment.util"

const MS_PER_MINUTE = 60_000

/**
 * Calcula a meta de água de cada dia pedido. O treino entra só no dia de treino (sessão sincronizada ou dia
 * planejado), e o clima só no dia de hoje, a partir do cache da previsão; depois de gravado, o ajuste de clima do
 * dia fica fixo (`frozenClimate`).
 */
@Injectable()
export class HydrationGoalService {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly healthProfileRepository: HealthProfileRepository,
    private readonly completedWorkoutSessionRepository: CompletedWorkoutSessionRepository,
    private readonly weatherRepository: WeatherRepository,
  ) {}

  async calculateForDays({ userId, timezone, days }: CalculateHydrationGoalsInput): Promise<HydrationDayGoal[]> {
    if (days.length === 0) return []

    const [profile, workoutPreference, dietPreference, healthProfile] = await Promise.all([
      this.profileRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
      this.dietPreferenceRepository.findOne(userId),
      this.healthProfileRepository.findOne(userId),
    ])

    if (!profile || !workoutPreference || !dietPreference) {
      throw new IncompleteAccountError()
    }

    const today = getTodayInTimezone(timezone)
    const sessionMinutesByDay = await this.findSessionMinutesByDay({
      userId,
      timezone,
      days: days.map(day => day.date),
    })

    const needsTodayClimate = days.some(day => day.date.getTime() === today.getTime() && day.frozenClimate === null)
    const todayClimate = needsTodayClimate ? await this.resolveTodayClimate(profile, today) : null

    const age = ageCalculator({ birthDate: profile.birthDate })
    const reproductiveStatus = this.resolveReproductiveStatus(healthProfile, today)

    return days.map(({ date, frozenClimate }) => {
      const sessionMinutes = sessionMinutesByDay.get(date.getTime()) ?? 0
      const plannedMinutes = isPlannedTrainingDay({ date, availableWeekDays: workoutPreference.availableWeekDays })
        ? workoutPreference.availableTimePerDayInSeconds / 60
        : 0
      const climate = frozenClimate ?? (date.getTime() === today.getTime() ? todayClimate : null)

      const breakdown = calculateHydrationGoal({
        age,
        biologicalSex: profile.biologicalSex,
        weightInKg: profile.currentWeightInKg,
        heightInCm: profile.heightInCm,
        sweatLevel: profile.sweatLevel,
        trainingStyle: workoutPreference.trainingStyle,
        trainingMinutes: sessionMinutes > 0 ? sessionMinutes : plannedMinutes,
        reproductiveStatus,
        fluidRestrictionInMl: healthProfile?.fluidRestrictionInMl ?? null,
        climateAdjustmentInMl: climate?.climateAdjustmentInMl ?? null,
      })

      return { date, ...breakdown, maxApparentTemperatureInCelsius: climate?.maxApparentTemperatureInCelsius ?? null }
    })
  }

  private async findSessionMinutesByDay({
    userId,
    timezone,
    days,
  }: {
    userId: string
    timezone: string
    days: Date[]
  }): Promise<Map<number, number>> {
    const times = days.map(day => day.getTime())
    const firstDay = new Date(Math.min(...times))
    const lastDay = new Date(Math.max(...times))

    const sessions = await this.completedWorkoutSessionRepository.findManyByPeriod({
      userId,
      from: getDayStartInTimezone({ day: firstDay, timezone }),
      to: getDayStartInTimezone({ day: addCalendarDays({ day: lastDay, amount: 1 }), timezone }),
    })

    const minutesByDay = new Map<number, number>()

    for (const session of sessions) {
      const day = toCalendarDayInTimezone({ date: session.completedAt, timezone }).getTime()
      const minutes = Math.max(session.completedAt.getTime() - session.startedAt.getTime(), 0) / MS_PER_MINUTE

      minutesByDay.set(day, (minutesByDay.get(day) ?? 0) + minutes)
    }

    return minutesByDay
  }

  private async resolveTodayClimate(profile: Profile, today: Date): Promise<FrozenClimate | null> {
    const { approximateLatitude, approximateLongitude, locationUpdatedAt } = profile

    if (approximateLatitude === null || approximateLongitude === null || locationUpdatedAt === null) return null
    if (differenceInDays(new Date(), locationUpdatedAt) >= ACTIVE_LOCATION_WINDOW_IN_DAYS) return null

    const dailyClimate = await this.weatherRepository.findDailyClimate({
      gridKey: toWeatherGridKey({ latitude: approximateLatitude, longitude: approximateLongitude }),
      timezone: profile.timezone,
      date: today,
    })

    if (dailyClimate === null) return null

    return {
      climateAdjustmentInMl: resolveClimateHydrationAdjustment(dailyClimate),
      maxApparentTemperatureInCelsius: dailyClimate.maxApparentTemperatureInCelsius,
    }
  }

  private resolveReproductiveStatus(healthProfile: HealthProfile | null, today: Date): ReproductiveStatus {
    if (healthProfile === null) return "NONE"

    if (healthProfile.reproductiveStatus === "PREGNANT") {
      const isPregnant =
        healthProfile.pregnancyDueDate !== null &&
        resolvePregnancyTrimester({ dueDate: healthProfile.pregnancyDueDate, today }) !== null

      return isPregnant ? "PREGNANT" : "NONE"
    }

    return healthProfile.reproductiveStatus
  }
}
