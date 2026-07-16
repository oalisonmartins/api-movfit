import { Module } from "@nestjs/common";
import { RequestContextService } from "src/common/services/request-context.service";
import { DatabaseModule } from "src/infra/database/database.module";
import { HydrationModule } from "src/modules/hydration/hydration.module";
import { AddHydrationEntryUsecase } from "src/modules/hydration/hydration-entry/application/usecases/add-hydration-entry.usecase";
import { HydrationEntryController } from "src/modules/hydration/hydration-entry/http/hydration-entry.controller";
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service";

@Module({
  imports: [DatabaseModule, HydrationModule],
  controllers: [HydrationEntryController],
  providers: [AddHydrationEntryUsecase, RequestContextService, HydrationLogService],
})
export class HydrationEntryModule {}
