import { Body, Controller, Post, UseGuards } from '@nestjs/common'
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard'
import { OnboardingGuard } from 'src/common/guards/onboarding.guard'
import { IntakeWaterUseCase } from 'src/modules/hydration/hydration-entry/application/usecases/intake-water.usecase'
import { IntakeWaterDto } from 'src/modules/hydration/hydration-entry/http/dtos/intake-water.dto'

@UseGuards(JwtAuthGuard, OnboardingGuard)
@Controller('hydrations/entries')
export class HydrationEntryController {
  constructor(private readonly intakeWaterUseCase: IntakeWaterUseCase) {}

  @Post()
  intakeWater(@Body() body: IntakeWaterDto) {
    return this.intakeWaterUseCase.execute(body.amountInMl)
  }
}
