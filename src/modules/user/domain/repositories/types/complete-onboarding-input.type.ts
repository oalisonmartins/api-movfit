import type { CreateBodyMeasurementInput } from "src/modules/body-measurement/domain/repositories/types/create-body-measurement-log.type"
import type { CreateDietPreferenceInput } from "src/modules/diet/diet-preference/application/types/create-diet-preference.type"
import type { CreateProfileInput } from "src/modules/profile/domain/repositories/types/create-profile.type"
import type { CreateWorkoutPreferenceInput } from "src/modules/workout/workout-preference/application/types/create-workout-preference.type"

export interface CompleteOnboardingInput {
  userId: string
  /** Dia de calendário (meia-noite UTC) usado no body measurement log e no weight log iniciais. */
  date: Date
  /** Perfil e medidas já convertidos para o sistema métrico. */
  profile: CreateProfileInput
  dietPreference: CreateDietPreferenceInput
  workoutPreference: CreateWorkoutPreferenceInput
  measurements: CreateBodyMeasurementInput[]
}
