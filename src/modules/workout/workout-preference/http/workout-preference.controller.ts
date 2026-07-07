import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { GetWorkoutPreferencesUsecase } from "src/modules/workout/workout-preference/application/usecases/get-workout-preferences.usecase";
import { GetWorkoutPreferencesResponseDto } from "src/modules/workout/workout-preference/http/dtos/get-workout-preferences.dto";

@Controller("workouts/preferences")
export class WorkoutPreferenceController {
  constructor(private readonly getWorkoutPreferencesUsecase: GetWorkoutPreferencesUsecase) {}

  @ApiOkResponse({ type: GetWorkoutPreferencesResponseDto })
  @Throttle({ heavy: { ttl: 60000, limit: 10 } })
  @Get()
  getWorkoutPreference() {
    return this.getWorkoutPreferencesUsecase.execute();
  }
}
