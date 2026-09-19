import { Type } from "class-transformer"
import { IsDefined, IsOptional, ValidateNested } from "class-validator"
import { BodyMeasurementLogDto } from "src/modules/body-measurement/http/dtos/body-measurement-log.dto"
import { CreateBodyMeasurementLogRequestDto } from "src/modules/body-measurement/http/dtos/create-body-measurement-log.dto"
import { CreateDietPreferenceRequestDto } from "src/modules/diet/diet-preference/http/dtos/create-diet-preferences.dto"
import { DietPreferenceDto } from "src/modules/diet/diet-preference/http/dtos/diet-preference.dto"
import { CreateProfileRequestDto } from "src/modules/profile/http/dtos/create-profile.dto"
import { ProfileDto } from "src/modules/profile/http/dtos/profile.dto"
import { WeightLogDto } from "src/modules/weight-log/http/dtos/create-weight-log.dto"
import { CreateWorkoutPreferenceRequestDto } from "src/modules/workout/workout-preference/http/dtos/create-workout-preference.dto"
import { WorkoutPreferenceDto } from "src/modules/workout/workout-preference/http/dtos/workout-preference.dto"
import {
  CompleteOnboardingSetupInput,
  CompleteOnboardingSetupOutput,
} from "../../application/types/complete-onboarding-setup.type"

export class CompleteOnboardingSetupRequestDto implements CompleteOnboardingSetupInput {
  @IsDefined()
  @ValidateNested()
  @Type(() => CreateProfileRequestDto)
  profile: CreateProfileRequestDto

  @IsDefined()
  @ValidateNested()
  @Type(() => CreateDietPreferenceRequestDto)
  dietPreference: CreateDietPreferenceRequestDto

  @IsDefined()
  @ValidateNested()
  @Type(() => CreateWorkoutPreferenceRequestDto)
  workoutPreference: CreateWorkoutPreferenceRequestDto

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateBodyMeasurementLogRequestDto)
  bodyMeasurement?: CreateBodyMeasurementLogRequestDto
}

export class CompleteOnboardingSetupResponseDto implements CompleteOnboardingSetupOutput {
  profile: ProfileDto
  dietPreference: DietPreferenceDto
  workoutPreference: WorkoutPreferenceDto
  bodyMeasurementLog: BodyMeasurementLogDto
  weightLog: WeightLogDto
}
