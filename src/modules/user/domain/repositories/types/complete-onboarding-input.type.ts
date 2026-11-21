import type { CreateBodyMeasurementInput } from "src/modules/body-measurement/domain/repositories/types/create-body-measurement-log.type"
import type { CreateDietPreferenceInput } from "src/modules/diet/diet-preference/application/types/create-diet-preference.type"
import type { CreateProfileInput } from "src/modules/profile/domain/repositories/types/create-profile.type"
import type { CreateWorkoutPreferenceRepositoryInput } from "src/modules/workout/workout-preference/domain/repositories/types/create-workout-preference.type"

export interface CompleteOnboardingInput {
  userId: string
  date: Date
  profile: CreateProfileInput
  dietPreference: CreateDietPreferenceInput
  workoutPreference: CreateWorkoutPreferenceRepositoryInput
  measurements: CreateBodyMeasurementInput[]
}
