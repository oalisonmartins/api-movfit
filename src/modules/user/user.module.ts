import { forwardRef, Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { ProfileModule } from "src/modules/profile/profile.module"
import { PrismaUserRepository } from "src/modules/user/infra/repositories/prisma-user.repository"
import { RequestContextService } from "src/shared/context/request-context.service"

import { DietModule } from "../diet/diet.module"
import { WorkoutModule } from "../workout/workout.module"
import { DeleteAccountUseCase } from "./application/use-cases/delete-account.use-case"
import { ExportUserDataUseCase } from "./application/use-cases/export-user-data.use-case"
import { GetMeUseCase } from "./application/use-cases/get-me.use-case"
import { UserRepository } from "./domain/repositories/user.repository"
import { UserController } from "./http/user.controller"

@Module({
  imports: [DatabaseModule, WorkoutModule, forwardRef(() => ProfileModule), DietModule],
  controllers: [UserController],
  providers: [
    GetMeUseCase,
    DeleteAccountUseCase,
    ExportUserDataUseCase,
    RequestContextService,
    {
      provide: UserRepository,
      useClass: PrismaUserRepository,
    },
  ],
  exports: [UserRepository],
})
export class UserModule {}
