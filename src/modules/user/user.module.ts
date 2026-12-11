import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { ProfileModule } from "src/modules/profile/profile.module"
import { PrismaUserRepository } from "src/modules/user/infrastructure/repositories/prisma-user.repository"
import { RequestContextService } from "src/shared/context/request-context.service"

import { DietModule } from "../diet/diet.module"
import { WorkoutModule } from "../workout/workout.module"
import { DeleteUserAccountUseCase } from "./application/use-cases/delete-user-account.use-case"
import { ExportUserDataUseCase } from "./application/use-cases/export-user-data.use-case"
import { GetUserDetailsUseCase } from "./application/use-cases/get-user-details.use-case"
import { UserRepository } from "./domain/repositories/user.repository"
import { DeleteUserAccountController } from "./http/controllers/delete-user-account.controller"
import { ExportUserDataController } from "./http/controllers/export-user-data.controller"
import { GetUserDetailsController } from "./http/controllers/get-user-details.controller"

@Module({
  imports: [DatabaseModule, WorkoutModule, ProfileModule, DietModule],
  controllers: [GetUserDetailsController, DeleteUserAccountController, ExportUserDataController],
  providers: [
    GetUserDetailsUseCase,
    DeleteUserAccountUseCase,
    ExportUserDataUseCase,
    RequestContextService,
    { provide: UserRepository, useClass: PrismaUserRepository },
  ],
  exports: [UserRepository],
})
export class UserModule {}
