import type { TrainingStyle } from "src/modules/workout/workout-preference/domain/enums/training-style.enum"
import { DAYS_PER_WEEK } from "../../domain/constants/energy-balance.constant"

/** Equivalentes metabólicos médios da sessão inteira (com descanso entre séries). Sem estilo informado, musculação. */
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
  /** Com passos do aparelho, o cardio extra (caminhada, corrida) já entra na contagem de passos. */
  isCardioCountedInSteps: boolean
}

interface TrainingEnergy {
  sessionEnergyInKcal: number
  dailyAverageInKcal: number
}

/** Gasto do treino acima do repouso (kcal), por sessão e na média diária da semana. */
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
