import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ProfileModule } from "../profile/profile.module"
import { DeleteHealthProfileUseCase } from "./application/use-cases/delete-health-profile.use-case"
import { GetHealthProfileUseCase } from "./application/use-cases/get-health-profile.use-case"
import { UpsertHealthProfileUseCase } from "./application/use-cases/upsert-health-profile.use-case"
import { HealthProfileRepository } from "./domain/repositories/health-profile.repository"
import { HealthProfileController } from "./http/health-profile.controller"
import { PrismaHealthProfileRepository } from "./infrastructure/repositories/prisma-health-profile.repository"

@Module({
  imports: [DatabaseModule, ProfileModule],
  controllers: [HealthProfileController],
  providers: [
    GetHealthProfileUseCase,
    UpsertHealthProfileUseCase,
    DeleteHealthProfileUseCase,
    RequestContextService,
    {
      provide: HealthProfileRepository,
      useClass: PrismaHealthProfileRepository,
    },
  ],
  exports: [HealthProfileRepository],
})
export class HealthProfileModule {}
