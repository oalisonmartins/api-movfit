import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DatabaseModule } from 'src/infra/database/database.module'
import { PrismaUsersRepository } from 'src/infra/prisma/repositories/users/prisma-users.repository'
import { DietPreferencesModule } from 'src/modules/diet/preferences/diet-preferences.module'
import { ProfilesModule } from 'src/modules/profiles/profiles.module'
import { UsersController } from 'src/modules/users/controller/users.controller'
import { UsersRepository } from 'src/modules/users/repositories/users-repository'
import { MeUseCase } from 'src/modules/users/use-cases/me.use-case'
import { WorkoutPreferenceModule } from '../workout/preference/workout-preference.module'

@Module({
  imports: [DatabaseModule, WorkoutPreferenceModule, ProfilesModule, DietPreferencesModule],
  controllers: [UsersController],
  exports: [UsersRepository],
  providers: [
    MeUseCase,
    RequestContextService,
    {
      provide: UsersRepository,
      useClass: PrismaUsersRepository,
    },
  ],
})
export class UsersModule {}
