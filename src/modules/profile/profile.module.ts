import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DatabaseModule } from "src/infra/database/database.module";
import { PrismaProfileRepository } from "src/modules/profile/infrastructure/repositories/prisma-profile.repository";
import { ProfileController } from "src/modules/profile/http/profile.controller";
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository";
import { UpdateProfileUsecase } from "src/modules/profile/application/usecases/update-profile.usecase";

@Module({
  imports: [DatabaseModule],
  controllers: [ProfileController],
  providers: [
    UpdateProfileUsecase,
    RequestContextService,
    {
      provide: ProfileRepository,
      useClass: PrismaProfileRepository,
    },
  ],
  exports: [ProfileRepository],
})
export class ProfileModule {}
