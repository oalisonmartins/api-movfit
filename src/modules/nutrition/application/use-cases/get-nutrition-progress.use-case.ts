import { Injectable } from "@nestjs/common"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import { resolveDailyMacroTarget } from "src/modules/macro-target/application/utils/resolve-daily-macro-target.util"
import type {
  GetNutritionProgressInput,
  GetNutritionProgressOutput,
  NutritionDayType,
} from "src/modules/nutrition/application/types/get-nutrition-progress.type"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { isPlannedTrainingDay } from "src/modules/workout/workout-preference/application/utils/is-planned-training-day.util"
import type { WorkoutPreference } from "src/modules/workout/workout-preference/domain/entities/workout-preference.entity"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { CompletedWorkoutSessionRepository } from "src/modules/workout/workout-session/domain/repositories/completed-workout-session.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { addCalendarDays } from "src/shared/utils/add-calendar-days.util"
import { getDayStartInTimezone } from "src/shared/utils/get-day-start-in-timezone.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"
import { NutritionLogService } from "../../nutrition-log/application/services/nutrition-log.service"
import { NutritionProgressPresenter } from "../../nutrition-log/http/presenters/nutrition-progress.presenter"

@Injectable()
export class GetNutritionProgressUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly nutritionLogService: NutritionLogService,
    private readonly macroTargetService: MacroTargetService,
    private readonly dietPreferenceRepository: DietPreferenceRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly workoutPreferenceRepository: WorkoutPreferenceRepository,
    private readonly completedWorkoutSessionRepository: CompletedWorkoutSessionRepository,
  ) {}

  async execute(input: GetNutritionProgressInput): Promise<GetNutritionProgressOutput> {
    const userId = this.requestContext.getUserId()

    const [dietPreference, profile, workoutPreference] = await Promise.all([
      this.dietPreferenceRepository.findOne(userId),
      this.profileRepository.findOne(userId),
      this.workoutPreferenceRepository.findOne(userId),
    ])

    const isIncompleteAccount = !dietPreference || !profile || !workoutPreference

    if (isIncompleteAccount) {
      throw new IncompleteAccountError()
    }

    const { macroTarget, settings } = await this.macroTargetService.getOrCalculate({
      userId,
      profile,
      workoutPreference,
    })

    const nutritionLog = await this.nutritionLogService.findOrCreate(userId, input.date)

    // Com metas por dia ativadas, o dia de treino e o de descanso têm calorias (carboidrato) diferentes.
    const isTrainingDay = settings.usesTrainingDayTargets
      ? await this.isTrainingDay({
          userId,
          date: toCalendarDay(input.date),
          timezone: profile.timezone,
          workoutPreference,
        })
      : false

    // Sem metas por dia, o tipo do dia não muda a meta e não é informado.
    const dayType: NutritionDayType | null = settings.usesTrainingDayTargets
      ? isTrainingDay
        ? "TRAINING"
        : "REST"
      : null

    return {
      nutritionProgress: NutritionProgressPresenter.toHttp({
        nutritionLog,
        macroTarget: resolveDailyMacroTarget({
          macroTarget,
          usesTrainingDayTargets: settings.usesTrainingDayTargets,
          isTrainingDay,
        }),
      }),
      dayType,
    }
  }

  private async isTrainingDay({
    userId,
    date,
    timezone,
    workoutPreference,
  }: {
    userId: string
    date: Date
    timezone: string
    workoutPreference: WorkoutPreference
  }): Promise<boolean> {
    if (isPlannedTrainingDay({ date, availableWeekDays: workoutPreference.availableWeekDays })) return true

    const sessions = await this.completedWorkoutSessionRepository.findManyByPeriod({
      userId,
      from: getDayStartInTimezone({ day: date, timezone }),
      to: getDayStartInTimezone({ day: addCalendarDays({ day: date, amount: 1 }), timezone }),
    })

    return sessions.length > 0
  }
}
