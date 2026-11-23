import { forwardRef, Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { UpdateProfileUseCase } from "src/modules/profile/application/use-cases/update-profile.use-case"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { ProfileController } from "src/modules/profile/http/profile.controller"
import { PrismaProfileRepository } from "src/modules/profile/infra/repositories/prisma-profile.repository"
import { WeightLogModule } from "src/modules/weight-log/weight-log.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { CreateProfileUseCase } from "./application/use-cases/create-profile.use-case"
import { DeleteProfileLocationUseCase } from "./application/use-cases/delete-profile-location.use-case"
import { GetProfileUseCase } from "./application/use-cases/get-profile.use-case"
import { UpdateProfileLocationUseCase } from "./application/use-cases/update-profile-location.use-case"

@Module({
  imports: [DatabaseModule, forwardRef(() => WeightLogModule)],
  controllers: [ProfileController],
  providers: [
    GetProfileUseCase,
    CreateProfileUseCase,
    UpdateProfileUseCase,
    UpdateProfileLocationUseCase,
    DeleteProfileLocationUseCase,
    RequestContextService,
    {
      provide: ProfileRepository,
      useClass: PrismaProfileRepository,
    },
  ],
  exports: [ProfileRepository],
})
export class ProfileModule {}
