import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { HydrationModule } from "src/modules/hydration/hydration.module"
import { CreateHydrationEntryUseCase } from "src/modules/hydration/hydration-entry/application/use-cases/create-hydration-entry.use-case"
import { HydrationEntryController } from "src/modules/hydration/hydration-entry/http/hydration-entry.controller"
import { HydrationLogService } from "src/modules/hydration/hydration-log/application/services/hydration-log.service"
import { ProfileModule } from "src/modules/profile/profile.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { GetHydrationEntriesHistoryUseCase } from "./application/use-cases/get-hydration-entries-history.use-case"
import { UpdateHydrationEntryUseCase } from "./application/use-cases/update-hydration-entry.use-case"

@Module({
  imports: [DatabaseModule, HydrationModule, ProfileModule],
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
