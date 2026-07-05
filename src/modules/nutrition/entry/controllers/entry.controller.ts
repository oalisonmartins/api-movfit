import { Body, Controller, Post, UseGuards, UseInterceptors } from '@nestjs/common'
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard'
import { OnboardingGuard } from 'src/common/guards/onboarding.guard'
import { Timezone } from 'src/modules/hydration/hydration-log/http/decorators/timezone.decorator'
import { TimezoneInterceptor } from 'src/modules/hydration/hydration-log/http/interceptors/timezone.interceptor'
import { AddNutritionEntryRequestDto } from 'src/modules/nutrition/entry/dtos/add-entry.dto'
import { AddNutritionEntryUseCase } from 'src/modules/nutrition/entry/use-cases/add-entry.use-case'

@UseGuards(JwtAuthGuard, OnboardingGuard)
@Controller('nutrition/entry')
export class NutritionEntryController {
  constructor(private readonly addNutritionEntryUseCase: AddNutritionEntryUseCase) {}

  @Timezone()
  @UseInterceptors(TimezoneInterceptor)
  @Post()
  addNutritionEntry(@Body() body: AddNutritionEntryRequestDto) {
    return this.addNutritionEntryUseCase.execute(body)
  }
}
