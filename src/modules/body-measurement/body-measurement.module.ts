import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ProfileModule } from "../profile/profile.module"
import { WorkoutModule } from "../workout/workout.module"
import { CreateBodyMeasurementLogUseCase } from "./application/use-cases/create-body-measurement-log.use-case"
import { GetBodyMeasurementsEvolutionUseCase } from "./application/use-cases/get-body-measurements-evolution.use-case"
import { GetLatestBodyMeasurementLogUseCase } from "./application/use-cases/get-latest-body-measurement-log.use-case"
import { GetSuggestedMeasurementMusclesUseCase } from "./application/use-cases/get-suggested-measurement-muscles.use-case"
import { BodyMeasurementLogRepository } from "./domain/repositories/body-measurement-log.repository"
import { BodyMeasurementController } from "./http/body-measurement.controller"
import { PrismaBodyMeasurementLogRepository } from "./infra/repositories/prisma-body-measurement-log.repository"

@Module({
  imports: [DatabaseModule, ProfileModule, WorkoutModule],
  controllers: [BodyMeasurementController],
  providers: [
    RequestContextService,
    CreateBodyMeasurementLogUseCase,
    GetBodyMeasurementsEvolutionUseCase,
    GetLatestBodyMeasurementLogUseCase,
    GetSuggestedMeasurementMusclesUseCase,
    {
      provide: BodyMeasurementLogRepository,
      useClass: PrismaBodyMeasurementLogRepository,
    },
  ],
  exports: [BodyMeasurementLogRepository],
})
export class BodyMeasurementModule {}
