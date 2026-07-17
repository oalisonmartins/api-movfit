import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DatabaseModule } from "src/infra/database/database.module"
import { UpdateProfileUseCase } from "src/modules/profile/application/usecases/update-profile.usecase"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { ProfileController } from "src/modules/profile/http/profile.controller"
import { PrismaProfileRepository } from "src/modules/profile/infrastructure/repositories/prisma-profile.repository"
import { CreateProfileUseCase } from "./application/usecases/create-profile.usecase"

@Module({
  imports: [DatabaseModule],
  controllers: [ProfileController],
  providers: [
    CreateProfileUseCase,
    UpdateProfileUseCase,
    RequestContextService,
    {
      provide: ProfileRepository,
      useClass: PrismaProfileRepository,
    },
  ],
  exports: [ProfileRepository],
})
export class ProfileModule {}
