import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { GetDietPreferencesUseCase } from 'src/modules/diet/diet-preference/application/usecases/get-diet-preferences.usecase'
import { UpdateDietPreferencesUsecase } from 'src/modules/diet/diet-preference/application/usecases/update-diet-preferences.usecase'
import { DietPreferencesController } from 'src/modules/diet/diet-preference/http/diet-preferences.controller'

import { DietModule } from '../diet.module'

@Module({
  imports: [DietModule],
  controllers: [DietPreferencesController],
  providers: [UpdateDietPreferencesUsecase, GetDietPreferencesUseCase, RequestContextService],
})
export class DietPreferenceModule {}
