import { Module } from "@nestjs/common"
import { RequestContextService } from "src/common/services/request-context.service"
import { DatabaseModule } from "src/infra/database/database.module"
import { HydrationModule } from "src/modules/hydration/hydration.module"
import { CreateHydrationEntryUseCase } from "src/modules/hydration/hydration-entry/application/usecases/create-hydration-entry.usecase"
import { HydrationEntryController } from "src/modules/hydration/hydration-entry/http/hydration-entry.controller"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { GetHydrationEntriesHistoryUseCase } from "./application/usecases/get-hydration-entries-history.usecase"
import { UpdateHydrationEntryUseCase } from "./application/usecases/update-hydration-entry.usecase"

@Module({
  imports: [DatabaseModule, HydrationModule],
  controllers: [HydrationEntryController],
  providers: [
    CreateHydrationEntryUseCase,
    UpdateHydrationEntryUseCase,
    GetHydrationEntriesHistoryUseCase,
    RequestContextService,
    HydrationLogService,
  ],
})
export class HydrationEntryModule {}
