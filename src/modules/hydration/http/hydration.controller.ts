import { Controller, Get, UseGuards } from '@nestjs/common'
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard'
import { OnboardingGuard } from 'src/common/guards/onboarding.guard'
import { GetHydrationProgressUsecase } from 'src/modules/hydration/application/usecases/get-hydration-progress.usecase'

@UseGuards(JwtAuthGuard, OnboardingGuard)
@Controller('hydrations')
export class HydrationController {
  constructor(private readonly getHydrationProgressUsecase: GetHydrationProgressUsecase) {}

  @Get('progress')
  getHydrationProgress() {
    return this.getHydrationProgressUsecase.execute()
  }
}
