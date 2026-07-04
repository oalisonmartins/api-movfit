import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { ApiCreatedResponse, ApiOkResponse } from '@nestjs/swagger/dist'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser } from 'src/common/decorators/current-user.decorator'
import { RequireDietPreference } from 'src/common/decorators/require-diet-preference.decorator'
import { RequireProfile } from 'src/common/decorators/require-profile.decorator'
import { RequireWorkoutPreference } from 'src/common/decorators/require-workout-preference.decorator'
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard'
import { OnboardingGuard } from 'src/common/guards/onboarding.guard'
import { DietPreferencesInterceptor } from 'src/common/interceptors/diet-preferences.interceptor'
import { ProfileInterceptor } from 'src/common/interceptors/profile.interceptor'
import { WorkoutPreferenceInterceptor } from 'src/common/interceptors/workout-preferences.interceptor'
import type { AuthUser } from 'src/common/types/auth-user.types'
import { CreateDietUsecase } from 'src/modules/diet/application/usecases/create-diet.usecase'
import { DeactiveDietUsecase } from 'src/modules/diet/application/usecases/deactive-diet.usecase'
import { DeleteDietUsecase } from 'src/modules/diet/application/usecases/delete-diet.usecase'
import { GetDietsUsecase } from 'src/modules/diet/application/usecases/get-diets.usecase'
import { GetMacrosUsecase } from 'src/modules/diet/application/usecases/get-macros.usecase'
import {
  CreateDietRequestDTO,
  CreateDietResponseDTO,
} from 'src/modules/diet/http/dtos/create-diet.dto'
import { DeleteDietDTO } from 'src/modules/diet/http/dtos/delete-diet.dto'
import { GetDietsQueryDTO, GetDietsResponseDTO } from 'src/modules/diet/http/dtos/get-diets.dto'

@UseGuards(JwtAuthGuard, OnboardingGuard)
@Controller('diets')
export class DietsController {
  constructor(
    private readonly getDietsUsecase: GetDietsUsecase,
    private readonly createDietUsecase: CreateDietUsecase,
    private readonly deleteDietUsecase: DeleteDietUsecase,
    private readonly getMacrosUsecase: GetMacrosUsecase,
    private readonly deactiveDietUsecase: DeactiveDietUsecase,
  ) {}

  @ApiOkResponse({ type: GetDietsResponseDTO })
  @Get()
  getDiets(@CurrentUser() user: AuthUser, @Query() query: GetDietsQueryDTO) {
    return this.getDietsUsecase.execute(user.id, query.isActive)
  }

  @RequireDietPreference()
  @UseInterceptors(DietPreferencesInterceptor)
  @ApiCreatedResponse({ type: CreateDietResponseDTO })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  createDiet(@Body() body: CreateDietRequestDTO) {
    return this.createDietUsecase.execute({
      goal: body.goal,
      meals: body.meals,
    })
  }

  @ApiOkResponse({ type: DeleteDietDTO })
  @HttpCode(HttpStatus.OK)
  @Delete()
  deleteDiet(@CurrentUser() user: AuthUser, @Query() query: DeleteDietDTO) {
    return this.deleteDietUsecase.execute({
      dietId: query.dietId,
      userId: user.id,
    })
  }

  @Patch()
  deactiveDiet(@CurrentUser() user: AuthUser) {
    return this.deactiveDietUsecase.execute(user.id)
  }

  @RequireProfile()
  @RequireDietPreference()
  @RequireWorkoutPreference()
  @UseInterceptors(ProfileInterceptor, DietPreferencesInterceptor, WorkoutPreferenceInterceptor)
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @Get('macros')
  getMacros() {
    return this.getMacrosUsecase.execute()
  }
}
