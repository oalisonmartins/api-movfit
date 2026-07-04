import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common'
import { ApiOkResponse } from '@nestjs/swagger'
import { Throttle } from '@nestjs/throttler'
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard'
import { OnboardingGuard } from 'src/common/guards/onboarding.guard'
import { GetDietPreferencesUseCase } from 'src/modules/diet/preferences/application/use-cases/get-diet-preferences.use-case'
import { UpdateDietPreferencesUseCase } from 'src/modules/diet/preferences/application/use-cases/update-diet-preferences.use-case'
import { DietPreferencesDto } from 'src/modules/diet/preferences/http/dtos/diet-preferences.dto'
import { UpdateDietPreferencesDto } from 'src/modules/diet/preferences/http/dtos/update-diet-preferences.dto'

@UseGuards(JwtAuthGuard, OnboardingGuard)
@Controller('diet/preferences')
export class DietPreferencesController {
  constructor(
    private readonly updateDietPreferencesUseCase: UpdateDietPreferencesUseCase,
    private readonly getDietPreferencesUseCase: GetDietPreferencesUseCase,
  ) {}

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @Patch()
  updateDietsPreference(@Body() body: UpdateDietPreferencesDto) {
    return this.updateDietPreferencesUseCase.execute(body)
  }

  @ApiOkResponse({ type: DietPreferencesDto })
  @Get()
  getDietsPreference() {
    return this.getDietPreferencesUseCase.execute()
  }
}
