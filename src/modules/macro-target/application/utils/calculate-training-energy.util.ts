import type { TrainingStyle } from "src/modules/workout/workout-preference/domain/enums/training-style.enum"
import { DAYS_PER_WEEK } from "../../domain/constants/energy-balance.constant"

const SESSION_MET_BY_STYLE: Record<TrainingStyle, number> = {
  STRENGTH: 5,
  MIXED: 6,
  CARDIO: 7,
}

const DEFAULT_SESSION_MET = SESSION_MET_BY_STYLE.STRENGTH
const EXTRA_CARDIO_MET = 7
const RESTING_MET = 1

interface CalculateTrainingEnergyInput {
  weightInKg: number
  sessionsPerWeek: number
  sessionDurationInMinutes: number
  style: TrainingStyle | null
  weeklyCardioMinutes: number | null
  isCardioCountedInSteps: boolean
}

interface TrainingEnergy {
  sessionEnergyInKcal: number
  dailyAverageInKcal: number
}

export const calculateTrainingEnergy = ({
  weightInKg,
  sessionsPerWeek,
  sessionDurationInMinutes,
  style,
  weeklyCardioMinutes,
  isCardioCountedInSteps,
}: CalculateTrainingEnergyInput): TrainingEnergy => {
  const sessionMet = style === null ? DEFAULT_SESSION_MET : SESSION_MET_BY_STYLE[style]
  const sessionEnergyInKcal = (sessionMet - RESTING_MET) * weightInKg * (sessionDurationInMinutes / 60)

  const extraCardioMinutes = isCardioCountedInSteps ? 0 : (weeklyCardioMinutes ?? 0)
  const extraCardioEnergyInKcal = (EXTRA_CARDIO_MET - RESTING_MET) * weightInKg * (extraCardioMinutes / 60)

  const weeklyEnergyInKcal = sessionEnergyInKcal * sessionsPerWeek + extraCardioEnergyInKcal

  return {
    sessionEnergyInKcal,
    dailyAverageInKcal: weeklyEnergyInKcal / DAYS_PER_WEEK,
  }
}
