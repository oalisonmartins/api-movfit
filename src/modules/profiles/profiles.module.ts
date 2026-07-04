import { Module } from '@nestjs/common'
import { RequestContextService } from 'src/common/services/request-context.service'
import { DatabaseModule } from 'src/infra/database/database.module'
import { PrismaProfilesRepository } from 'src/infra/prisma/repositories/profiles/prisma-profiles.repository'
import { ProfilesController } from 'src/modules/profiles/controller/profiles.controller'
import { ProfilesRepository } from 'src/modules/profiles/repositories/profiles.repository'
import { UpdateProfileUseCase } from 'src/modules/profiles/use-cases/update-profile.use-case'

@Module({
  imports: [DatabaseModule],
  controllers: [ProfilesController],
  exports: [ProfilesRepository],
  providers: [
    UpdateProfileUseCase,
    RequestContextService,
    {
      provide: ProfilesRepository,
      useClass: PrismaProfilesRepository,
    },
  ],
})
export class ProfilesModule {}
