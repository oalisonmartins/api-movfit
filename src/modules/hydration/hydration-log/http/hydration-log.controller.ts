import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { ApiCreatedResponse } from '@nestjs/swagger'
import { RequireDietPreference } from 'src/common/decorators/require-diet-preference.decorator'
import { RequireProfile } from 'src/common/decorators/require-profile.decorator'
import { RequireWorkoutPreference } from 'src/common/decorators/require-workout-preference.decorator'
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard'
import { OnboardingGuard } from 'src/common/guards/onboarding.guard'
import { DietPreferencesInterceptor } from 'src/common/interceptors/diet-preferences.interceptor'
import { ProfileInterceptor } from 'src/common/interceptors/profile.interceptor'
import { WorkoutPreferenceInterceptor } from 'src/common/interceptors/workout-preferences.interceptor'
import { CreateHydrationLogUsecase } from 'src/modules/hydration/hydration-log/application/usecases/create-hydration-log.usecase'
import { GetHydrationLogHistoryUsecase } from 'src/modules/hydration/hydration-log/application/usecases/get-hydration-history.usecase'
import { GetHydrationLogUsecase } from 'src/modules/hydration/hydration-log/application/usecases/get-hydration-log.usecase'
import { Timezone } from 'src/modules/hydration/hydration-log/http/decorators/timezone.decorator'
import { CreateHydrationLogDto } from 'src/modules/hydration/hydration-log/http/dtos/create-log.dto'
import { GetHydrationLogHistoryDto } from 'src/modules/hydration/hydration-log/http/dtos/get-history.dto'
import { GetHydrationLogDto } from 'src/modules/hydration/hydration-log/http/dtos/get-log.dto'
import { TimezoneInterceptor } from 'src/modules/hydration/hydration-log/http/interceptors/timezone.interceptor'

@UseGuards(JwtAuthGuard, OnboardingGuard)
@Controller('hydrations/logs')
export class HydrationLogController {
  constructor(
    private readonly createHydrationLogUsecase: CreateHydrationLogUsecase,
    private readonly getHydrationLogUsecase: GetHydrationLogUsecase,
    private readonly getHydrationLogHistoryUsecase: GetHydrationLogHistoryUsecase,
  ) {}

  @RequireProfile()
  @RequireDietPreference()
  @RequireWorkoutPreference()
  @UseInterceptors(ProfileInterceptor, DietPreferencesInterceptor, WorkoutPreferenceInterceptor)
  @ApiCreatedResponse({ type: CreateHydrationLogDto })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createHydrationLog() {
    return this.createHydrationLogUsecase.execute()
  }

  @Timezone()
  @UseInterceptors(TimezoneInterceptor)
  @Get()
  getHydrationLog(@Query() query: GetHydrationLogDto) {
    return this.getHydrationLogUsecase.execute(query.date)
  }

  @Timezone()
  @UseInterceptors(TimezoneInterceptor)
  @Get('history')
  getHydrationLogHistory(@Query() getHydrationLogHistoryDto: GetHydrationLogHistoryDto) {
    return this.getHydrationLogHistoryUsecase.execute(
      getHydrationLogHistoryDto.from,
      getHydrationLogHistoryDto.to,
    )
  }
}
