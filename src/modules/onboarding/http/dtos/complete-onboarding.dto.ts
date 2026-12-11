import { Type } from "class-transformer"
import { ArrayMaxSize, IsArray, IsDefined, IsOptional, ValidateNested } from "class-validator"
import { BodyMeasurementRequestDto } from "src/modules/body-measurement/http/dtos/create-body-measurement-log.dto"
import { CreateDietPreferenceRequestDto } from "src/modules/diet/diet-preference/http/dtos/create-diet-preferences.dto"
import { CreateProfileRequestDto } from "src/modules/profile/http/dtos/create-profile.dto"
import { CreateWorkoutPreferenceRequestDto } from "src/modules/workout/workout-preference/http/dtos/create-workout-preference.dto"
import { MAX_ACCEPTED_MEASUREMENTS } from "../constants/complete-onboarding.constant"

export class CompleteOnboardingRequestDto {
  @IsDefined()
  @ValidateNested()
  @Type(() => CreateProfileRequestDto)
  profile!: CreateProfileRequestDto

  @IsDefined()
  @ValidateNested()
  @Type(() => CreateDietPreferenceRequestDto)
  dietPreference!: CreateDietPreferenceRequestDto

  @IsDefined()
  @ValidateNested()
  @Type(() => CreateWorkoutPreferenceRequestDto)
  workoutPreference!: CreateWorkoutPreferenceRequestDto

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_ACCEPTED_MEASUREMENTS)
  @ValidateNested({ each: true })
  @Type(() => BodyMeasurementRequestDto)
  measurements?: BodyMeasurementRequestDto[]
}
