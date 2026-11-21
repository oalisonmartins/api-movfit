import { forwardRef, Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { NotificationModule } from "../notification/notification.module"
import { ProfileModule } from "../profile/profile.module"
import { UserModule } from "../user/user.module"
import { CheckWeightRemindersUseCase } from "./application/use-cases/check-weight-reminders.use-case"
import { CreateWeightLogUseCase } from "./application/use-cases/create-weight-log.use-case"
import { GetWeightEvolutionUseCase } from "./application/use-cases/get-weight-evolution.use-case"
import { WeightLogRepository } from "./domain/repositories/weight-log.repository"
import { WeightLogController } from "./http/weight-log.controller"
import { WeightReminderCron } from "./infra/crons/weight-reminder.cron"
import { PrismaWeightLogRepository } from "./infra/repositories/prisma-weight-log.repository"

@Module({
  imports: [DatabaseModule, NotificationModule, forwardRef(() => UserModule), forwardRef(() => ProfileModule)],
  controllers: [WeightLogController],
  providers: [
    RequestContextService,
    CreateWeightLogUseCase,
    GetWeightEvolutionUseCase,
    CheckWeightRemindersUseCase,
    WeightReminderCron,
    {
      provide: WeightLogRepository,
      useClass: PrismaWeightLogRepository,
    },
  ],
  exports: [WeightLogRepository],
})
export class WeightLogModule {}
