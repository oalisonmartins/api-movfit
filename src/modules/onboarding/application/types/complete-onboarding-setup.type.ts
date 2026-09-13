import type { CreateBodyMeasurementLogInput } from "src/modules/body-measurement/application/types/create-body-measurement-log.type"
import type { BodyMeasurementLogHttpOutput } from "src/modules/body-measurement/http/presenters/body-measurement-log.presenter"
import type { CreateDietPreferenceInput } from "src/modules/diet/diet-preference/application/types/create-diet-preference.type"
import type { DietPreferenceHttpOutput } from "src/modules/diet/diet-preference/http/presenters/diet-preference.presenter"
import type { CreateProfileInput } from "src/modules/profile/application/types/create-profile.type"
import type { ProfileHttpOutput } from "src/modules/profile/http/presenters/profile.presenter"
import type { CreateWorkoutPreferenceInput } from "src/modules/workout/workout-preference/application/types/create-workout-preference.type"
import type { WorkoutPreferenceHttpOutput } from "src/modules/workout/workout-preference/http/presenters/workout-preference.presenter"

export interface CompleteOnboardingSetupInput {
  profile: CreateProfileInput
  dietPreference: CreateDietPreferenceInput
  workoutPreference: CreateWorkoutPreferenceInput
  /** Etapa opcional: ausente ou sem `measurements` registra apenas o log do dia. */
  bodyMeasurement?: CreateBodyMeasurementLogInput
}

export interface CompleteOnboardingSetupOutput {
  profile: ProfileHttpOutput
  dietPreference: DietPreferenceHttpOutput
  workoutPreference: WorkoutPreferenceHttpOutput
  bodyMeasurementLog: BodyMeasurementLogHttpOutput
}
