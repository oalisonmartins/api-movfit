import type { ReproductiveStatus } from "src/modules/health-profile/domain/enums/reproductive-status.enum"
import type { PregnancyTrimester } from "src/modules/health-profile/domain/types/pregnancy-trimester.type"
import type { BiologicalSex } from "src/modules/profile/domain/enums/biological-sex.enum"
import { DAYS_PER_WEEK, KCAL_PER_KG_OF_BODY_WEIGHT } from "../../domain/constants/energy-balance.constant"

const MAX_DEFICIT_RATIO = { adult: 0.25, minor: 0.1 }
const MAX_SURPLUS_RATIO = { adult: 0.15, minor: 0.1 }
const MIN_CALORIES_BY_SEX: Record<BiologicalSex, number> = { MALE: 1500, FEMALE: 1200 }
const MINOR_MIN_MAINTENANCE_RATIO = 0.9

/** Acréscimos de referência (IOM) na gestação, por trimestre, e na lactação. */
const PREGNANCY_EXTRA_KCAL_BY_TRIMESTER: Record<PregnancyTrimester, number> = { 1: 0, 2: 340, 3: 452 }
const LACTATION_EXTRA_KCAL = 330

interface CalculateCalorieTargetInput {
  maintenanceInKcal: number
  basalMetabolicRateInKcal: number
  expectedWeeklyWeightChangeInKg: number
  biologicalSex: BiologicalSex
  isMinor: boolean
  reproductiveStatus: ReproductiveStatus
  pregnancyTrimester: PregnancyTrimester | null
}

/**
 * Meta de calorias: manutenção + ajuste do ritmo de peso, com travas de segurança (déficit/superávit máximos,
 * piso por sexo e pelo metabolismo basal, sem déficit na gestação e na lactação e menores perto da manutenção).
 */
export const calculateCalorieTarget = ({
  maintenanceInKcal,
  basalMetabolicRateInKcal,
  expectedWeeklyWeightChangeInKg,
  biologicalSex,
  isMinor,
  reproductiveStatus,
  pregnancyTrimester,
}: CalculateCalorieTargetInput): number => {
  const ageGroup = isMinor ? "minor" : "adult"
  const rawAdjustment = (expectedWeeklyWeightChangeInKg * KCAL_PER_KG_OF_BODY_WEIGHT) / DAYS_PER_WEEK
  const maxDeficit = maintenanceInKcal * MAX_DEFICIT_RATIO[ageGroup]
  const maxSurplus = maintenanceInKcal * MAX_SURPLUS_RATIO[ageGroup]

  let adjustment = Math.min(Math.max(rawAdjustment, -maxDeficit), maxSurplus)
  let extra = 0

  if (reproductiveStatus === "PREGNANT") {
    adjustment = Math.max(adjustment, 0)
    extra = pregnancyTrimester === null ? 0 : PREGNANCY_EXTRA_KCAL_BY_TRIMESTER[pregnancyTrimester]
  }

  if (reproductiveStatus === "LACTATING") {
    adjustment = Math.max(adjustment, 0)
    extra = LACTATION_EXTRA_KCAL
  }

  const floor = Math.max(
    MIN_CALORIES_BY_SEX[biologicalSex],
    basalMetabolicRateInKcal,
    isMinor ? maintenanceInKcal * MINOR_MIN_MAINTENANCE_RATIO : 0,
  )

  return Math.max(maintenanceInKcal + adjustment, floor) + extra
}
