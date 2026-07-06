import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DatabaseModule } from "src/infra/database/database.module";
import { ProfileModule } from "src/modules/profile/profile.module";
import { PrismaUserRepository } from "src/modules/user/infrastructure/repositories/prisma-user.repository";

import { DietModule } from "../diet/diet.module";
import { WorkoutPreferenceModule } from "../workout/preference/workout-preference.module";
import { GetMeUsecase } from "./application/usecases/get-me.usecase";
import { UserRepository } from "./domain/repositories/user.repository";
import { UserController } from "./http/user.controller";

@Module({
  imports: [DatabaseModule, WorkoutPreferenceModule, ProfileModule, DietModule],
  controllers: [UserController],
  providers: [
    GetMeUsecase,
    RequestContextService,
    {
      provide: UserRepository,
      useClass: PrismaUserRepository,
    },
  ],
  exports: [UserRepository],
})
export class UserModule {}
