import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DatabaseModule } from "src/infra/database/database.module";
import { PrismaUsersRepository } from "src/infra/prisma/repositories/users/prisma-users.repository";
import { ProfileModule } from "src/modules/profile/profile.module";
import { UsersController } from "src/modules/users/controller/users.controller";
import { UserRepository } from "src/modules/users/repositories/user.repository";
import { MeUseCase } from "src/modules/users/use-cases/me.use-case";
import { WorkoutPreferenceModule } from "../workout/preference/workout-preference.module";
import { DietModule } from "../diet/diet.module";

@Module({
  imports: [DatabaseModule, WorkoutPreferenceModule, ProfileModule, DietModule],
  controllers: [UsersController],
  providers: [
    MeUseCase,
    RequestContextService,
    {
      provide: UserRepository,
      useClass: PrismaUsersRepository,
    },
  ],
  exports: [UserRepository],
})
export class UsersModule {}
