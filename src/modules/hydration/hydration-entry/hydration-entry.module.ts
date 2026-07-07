import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DatabaseModule } from "src/infra/database/database.module";
import { HydrationModule } from "src/modules/hydration/hydration.module";
import { IntakeWaterUseCase } from "src/modules/hydration/hydration-entry/application/usecases/intake-water.usecase";
import { HydrationEntryController } from "src/modules/hydration/hydration-entry/http/hydration-entry.controller";
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service";

@Module({
  imports: [DatabaseModule, HydrationModule],
  controllers: [HydrationEntryController],
  providers: [IntakeWaterUseCase, RequestContextService, HydrationLogService],
})
export class HydrationEntryModule {}
