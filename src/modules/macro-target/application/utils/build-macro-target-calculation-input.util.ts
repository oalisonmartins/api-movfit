import { tz } from "@date-fns/tz"
import { differenceInCalendarDays } from "date-fns"
import { resolvePregnancyTrimester } from "src/modules/health-profile/application/utils/resolve-pregnancy-trimester.util"
import { DAYS_PER_WEEK } from "../../domain/constants/energy-balance.constant"
import type {
  BuildMacroTargetCalculationInput,
  BuiltMacroTargetCalculationInput,
} from "../types/build-macro-target-calculation-input.type"
import type { MacroTargetHealthInput } from "../types/macro-target-calculation.type"
import { estimateBodyFatPercentage } from "./estimate-body-fat-percentage.util"
import { resolveAverageDailySteps } from "./resolve-average-daily-steps.util"

const resolveHealth = ({ context, today }: BuildMacroTargetCalculationInput): MacroTargetHealthInput => {
  const healthProfile = context.healthProfile

  if (healthProfile === null) {
    return { reproductiveStatus: "NONE", pregnancyTrimester: null, hasDiabetes: false, hasKidneyDisease: false }
  }

  const pregnancyTrimester =
    healthProfile.reproductiveStatus === "PREGNANT" && healthProfile.pregnancyDueDate !== null
      ? resolvePregnancyTrimester({ dueDate: healthProfile.pregnancyDueDate, today })
      : null

  // Depois da data prevista do parto, a gestação deixa de valer até a pessoa atualizar os dados.
  const reproductiveStatus =
    healthProfile.reproductiveStatus === "PREGNANT" && pregnancyTrimester === null
      ? "NONE"
      : healthProfile.reproductiveStatus

  return {
    reproductiveStatus,
    pregnancyTrimester,
    hasDiabetes: healthProfile.hasDiabetes,
    hasKidneyDisease: healthProfile.hasKidneyDisease,
  }
}

/** Junta perfil, preferência de treino, dados opcionais e configurações na entrada pura do cálculo da meta. */
export const buildMacroTargetCalculationInput = (
  input: BuildMacroTargetCalculationInput,
): BuiltMacroTargetCalculationInput => {
  const { profile, workoutPreference, context, settings, today, age } = input
  const { bodyMeasurements } = context

  const bodyFatPercentage =
    profile.bodyFatPercentage ??
    estimateBodyFatPercentage({
      biologicalSex: profile.biologicalSex,
      heightInCm: profile.heightInCm,
      neckInCm: bodyMeasurements.neckInCm,
      // Para homens o método usa a circunferência na altura do umbigo (abdômen); para mulheres, a cintura.
      waistInCm:
        profile.biologicalSex === "MALE"
          ? (bodyMeasurements.abdomenInCm ?? bodyMeasurements.waistInCm)
          : bodyMeasurements.waistInCm,
      hipsInCm: bodyMeasurements.hipsInCm,
    })

  const averageDailySteps = resolveAverageDailySteps(context.dailySteps)

  const weeksUntilTargetDate =
    profile.targetDate === null
      ? null
      : differenceInCalendarDays(profile.targetDate, today, { in: tz("UTC") }) / DAYS_PER_WEEK

  return {
    calculationInput: {
      age,
      biologicalSex: profile.biologicalSex,
      weightInKg: profile.currentWeightInKg,
      heightInCm: profile.heightInCm,
      goal: profile.goal,
      activityLevel: profile.activityLevel,
      bodyFatPercentage,
      averageDailySteps,
      training: {
        sessionsPerWeek: workoutPreference.availableDaysPerWeek,
        sessionDurationInMinutes: workoutPreference.availableTimePerDayInSeconds / 60,
        style: workoutPreference.trainingStyle,
        weeklyCardioMinutes: workoutPreference.weeklyCardioMinutes,
      },
      weightGoal: {
        pace: profile.weightChangePace,
        targetWeightInKg: profile.targetWeightInKg,
        weeksUntilTargetDate,
      },
      health: resolveHealth(input),
      calibrationAdjustmentInKcal: settings.calibrationAdjustmentInKcal,
    },
    hasBodyFatPercentage: bodyFatPercentage !== null,
    hasDailySteps: averageDailySteps !== null,
  }
}
