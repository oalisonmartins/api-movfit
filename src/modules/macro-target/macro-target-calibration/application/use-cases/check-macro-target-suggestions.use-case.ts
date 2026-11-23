import { Injectable, Logger } from "@nestjs/common"
import { subDays } from "date-fns"
import { HealthProfileRepository } from "src/modules/health-profile/domain/repositories/health-profile.repository"
import { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import { calculateCalibrationSuggestion } from "src/modules/macro-target/application/utils/calculate-calibration-suggestion.util"
import {
  CALIBRATION_WINDOW_IN_DAYS,
  SUGGESTION_EXPIRATION_IN_DAYS,
} from "src/modules/macro-target/domain/constants/calibration.constant"
import { EvolutionDataRepository } from "src/modules/macro-target/domain/repositories/evolution-data.repository"
import { MacroTargetSettingsRepository } from "src/modules/macro-target/domain/repositories/macro-target-settings.repository"
import { MacroTargetSuggestionRepository } from "src/modules/macro-target/domain/repositories/macro-target-suggestion.repository"
import { NotificationPublisher } from "src/modules/notification/domain/contracts/notification-publisher.contract"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCalendarDayInTimezone } from "src/shared/utils/to-calendar-day-in-timezone.util"
import {
  DEFAULT_MACRO_TARGET_SUGGESTION_LANGUAGE,
  MACRO_TARGET_SUGGESTION_MESSAGES_BY_LANGUAGE,
  MACRO_TARGET_SUGGESTION_NOTIFICATION_TYPE,
} from "../constants/macro-target-suggestion-notification.constant"
import { MacroTargetSubjectService } from "../services/macro-target-subject.service"
import { isDueForSuggestion } from "../utils/is-due-for-suggestion.util"
import { summarizeEvolution } from "../utils/summarize-evolution.util"

/**
 * Para quem permitiu, compara a evolução real (peso e, se registrada, alimentação) com o esperado e cria uma
 * sugestão de ajuste da meta. Nada muda sem a pessoa aceitar. Gestação e lactação ficam de fora, porque o peso
 * muda por outros motivos.
 */
@Injectable()
export class CheckMacroTargetSuggestionsUseCase {
  private readonly logger = new Logger(CheckMacroTargetSuggestionsUseCase.name)

  constructor(
    private readonly macroTargetSettingsRepository: MacroTargetSettingsRepository,
    private readonly macroTargetSuggestionRepository: MacroTargetSuggestionRepository,
    private readonly evolutionDataRepository: EvolutionDataRepository,
    private readonly healthProfileRepository: HealthProfileRepository,
    private readonly macroTargetService: MacroTargetService,
    private readonly macroTargetSubject: MacroTargetSubjectService,
    private readonly notificationPublisher: NotificationPublisher,
  ) {}

  async execute(): Promise<void> {
    const now = new Date()

    await this.macroTargetSuggestionRepository.expirePendingCreatedBefore(subDays(now, SUGGESTION_EXPIRATION_IN_DAYS))

    const userIds = await this.macroTargetSettingsRepository.findUserIdsAllowingSuggestions()

    for (const userId of userIds) {
      try {
        await this.suggestForUser(userId, now)
      } catch (error) {
        this.logger.warn(
          `Falha ao avaliar a sugestão de meta de ${userId}`,
          error instanceof Error ? error.stack : error,
        )
      }
    }
  }

  private async suggestForUser(userId: string, now: Date): Promise<void> {
    const latestSuggestion = await this.macroTargetSuggestionRepository.findLatest(userId)

    if (!isDueForSuggestion(latestSuggestion, now)) return

    const [subject, healthProfile] = await Promise.all([
      this.macroTargetSubject.find(userId),
      this.healthProfileRepository.findOne(userId),
    ])

    if (subject === null) return
    if (healthProfile !== null && healthProfile.reproductiveStatus !== "NONE") return

    const { profile, workoutPreference } = subject
    const current = await this.macroTargetService.calculateForUser({ userId, profile, workoutPreference })

    const today = getTodayInTimezone(profile.timezone)
    const windowStart = subDays(today, CALIBRATION_WINDOW_IN_DAYS - 1)
    const calibratedDay =
      current.settings.calibratedAt === null
        ? null
        : toCalendarDayInTimezone({ date: current.settings.calibratedAt, timezone: profile.timezone })

    // Depois de uma calibração aceita, só os dados posteriores a ela contam.
    const from = calibratedDay !== null && calibratedDay > windowStart ? calibratedDay : windowStart
    const data = await this.evolutionDataRepository.findEvolutionData({ userId, from, to: today })
    const evolution = summarizeEvolution({ data, today })

    if (evolution === null) return

    const suggestion = calculateCalibrationSuggestion({
      observedWeeklyWeightChangeInKg: evolution.observedWeeklyWeightChangeInKg,
      averageDailyIntakeInKcal: evolution.averageDailyIntakeInKcal,
      formulaMaintenanceInKcal: current.calculation.formulaMaintenanceInKcal,
      maintenanceInKcal: current.calculation.maintenanceInKcal,
      currentAdjustmentInKcal: current.settings.calibrationAdjustmentInKcal,
      currentCalories: current.calculation.calories,
    })

    if (suggestion === null) return

    const simulated = await this.macroTargetService.calculateForUser({
      userId,
      profile,
      workoutPreference,
      calibrationAdjustmentInKcal: suggestion.suggestedAdjustmentInKcal,
    })

    // As travas de segurança podem anular o ajuste (ex.: meta já no piso); aí não há o que sugerir.
    if (simulated.calculation.calories === current.calculation.calories) return

    await this.macroTargetSuggestionRepository.create({
      userId,
      method: suggestion.method,
      currentAdjustmentInKcal: current.settings.calibrationAdjustmentInKcal,
      suggestedAdjustmentInKcal: suggestion.suggestedAdjustmentInKcal,
      currentCalories: current.calculation.calories,
      suggestedCalories: simulated.calculation.calories,
      observedWeeklyWeightChangeInKg: Math.round(evolution.observedWeeklyWeightChangeInKg * 1000) / 1000,
      expectedWeeklyWeightChangeInKg: suggestion.expectedWeeklyWeightChangeInKg,
      averageDailyIntakeInKcal:
        evolution.averageDailyIntakeInKcal === null ? null : Math.round(evolution.averageDailyIntakeInKcal),
      weighInCount: evolution.weighInCount,
      loggedDaysCount: evolution.loggedDaysCount,
      windowInDays: evolution.windowInDays,
    })

    this.notificationPublisher.notify(userId, {
      type: MACRO_TARGET_SUGGESTION_NOTIFICATION_TYPE,
      data: {
        message:
          MACRO_TARGET_SUGGESTION_MESSAGES_BY_LANGUAGE[profile.language] ??
          MACRO_TARGET_SUGGESTION_MESSAGES_BY_LANGUAGE[DEFAULT_MACRO_TARGET_SUGGESTION_LANGUAGE],
      },
    })
  }
}
