import { OmitType } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsDefined, IsOptional, ValidateNested } from "class-validator"
import { CreateBodyMeasurementLogRequestDto } from "src/modules/body-measurement/http/dtos/create-body-measurement-log.dto"
import { CreateDietPreferenceRequestDto } from "src/modules/diet/diet-preference/http/dtos/create-diet-preferences.dto"
import { CreateProfileRequestDto } from "src/modules/profile/http/dtos/create-profile.dto"
import { CreateWorkoutPreferenceRequestDto } from "src/modules/workout/workout-preference/http/dtos/create-workout-preference.dto"

export class OnboardingBodyMeasurementRequestDto extends OmitType(CreateBodyMeasurementLogRequestDto, [
  "date",
] as const) {}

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
  @ValidateNested()
  @Type(() => OnboardingBodyMeasurementRequestDto)
  bodyMeasurement?: OnboardingBodyMeasurementRequestDto
}
