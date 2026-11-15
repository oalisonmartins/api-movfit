import type { BodyMeasurementInput } from "src/modules/body-measurement/application/types/create-body-measurement-log.type"
import type { CreateDietPreferenceInput } from "src/modules/diet/diet-preference/application/types/create-diet-preference.type"
import type { CreateProfileInput } from "src/modules/profile/application/types/create-profile.type"
import type { CreateWorkoutPreferenceInput } from "src/modules/workout/workout-preference/application/types/create-workout-preference.type"

export interface CompleteOnboardingInput {
  profile: CreateProfileInput
  dietPreference: CreateDietPreferenceInput
  workoutPreference: CreateWorkoutPreferenceInput
  measurements?: BodyMeasurementInput[]
}
