import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { UpdateProfileUseCase } from "src/modules/profile/application/use-cases/update-profile.use-case"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { DeleteProfileLocationController } from "src/modules/profile/http/controllers/delete-profile-location.controller"
import { PrismaProfileRepository } from "src/modules/profile/infrastructure/repositories/prisma-profile.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { CreateProfileUseCase } from "./application/use-cases/create-profile.use-case"
import { DeleteProfileLocationUseCase } from "./application/use-cases/delete-profile-location.use-case"
import { GetProfileUseCase } from "./application/use-cases/get-profile.use-case"
import { UpdateProfileLocationUseCase } from "./application/use-cases/update-profile-location.use-case"
import { CreateProfileController } from "./http/controllers/create-profile.controller"
import { GetProfileController } from "./http/controllers/get-profile.controller"
import { UpdateProfileController } from "./http/controllers/update-profile.controller"
import { UpdateProfileLocationController } from "./http/controllers/update-profile-location.controller"

@Module({
  imports: [DatabaseModule],
  controllers: [
    CreateProfileController,
    GetProfileController,
    DeleteProfileLocationController,
    UpdateProfileLocationController,
    UpdateProfileController,
  ],
  providers: [
    GetProfileUseCase,
    CreateProfileUseCase,
    UpdateProfileUseCase,
    UpdateProfileLocationUseCase,
    DeleteProfileLocationUseCase,
    RequestContextService,
    { provide: ProfileRepository, useClass: PrismaProfileRepository },
  ],
  exports: [ProfileRepository],
})
export class ProfileModule {}
