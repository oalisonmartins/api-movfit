import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { EnrichFoodsUseCase } from "src/modules/food/application/use-cases/enrich-foods.use-case"
import { GetFoodByBarcodeUseCase } from "src/modules/food/application/use-cases/get-food-by-barcode.use-case"
import { ListFoodsUseCase } from "src/modules/food/application/use-cases/list-foods.use-case"
import { SyncGenericFoodsUseCase } from "src/modules/food/application/use-cases/sync-generic-foods.use-case"
import { FoodCatalog } from "src/modules/food/domain/contracts/food-catalog.contract"
import { FoodSearchCatalog } from "src/modules/food/domain/contracts/food-search-catalog.contract"
import { FoodRepository } from "src/modules/food/domain/repositories/food.repository"
import { FoodEnrichmentRepository } from "src/modules/food/domain/repositories/food-enrichment.repository"
import { GenericFoodRepository } from "src/modules/food/domain/repositories/generic-food.repository"
import { FoodEnrichmentCron } from "src/modules/food/infrastructure/crons/food-enrichment.cron"
import { OpenFoodFactsFoodCatalog } from "src/modules/food/infrastructure/providers/open-food-facts.provider"
import { USDAFoodDataCentralCatalog } from "src/modules/food/infrastructure/providers/usda-food-data-central.provider"
import { PrismaFoodRepository } from "src/modules/food/infrastructure/repositories/prisma-food.repository"
import { PrismaFoodEnrichmentRepository } from "src/modules/food/infrastructure/repositories/prisma-food-enrichment.repository"
import { PrismaGenericFoodRepository } from "src/modules/food/infrastructure/repositories/prisma-generic-food.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { ProfileModule } from "../profile/profile.module"
import { GetFoodByBarcodeController } from "./http/controllers/get-food-by-barcode.controller"
import { ListFoodsController } from "./http/controllers/list-foods.controller"

@Module({
  imports: [DatabaseModule, ProfileModule],
  controllers: [ListFoodsController, GetFoodByBarcodeController],
  providers: [
    RequestContextService,
    ListFoodsUseCase,
    GetFoodByBarcodeUseCase,
    EnrichFoodsUseCase,
    SyncGenericFoodsUseCase,
    FoodEnrichmentCron,
    { provide: FoodEnrichmentRepository, useClass: PrismaFoodEnrichmentRepository },
    { provide: GenericFoodRepository, useClass: PrismaGenericFoodRepository },
    { provide: FoodRepository, useClass: PrismaFoodRepository },
    { provide: FoodCatalog, useClass: OpenFoodFactsFoodCatalog },
    { provide: FoodSearchCatalog, useClass: USDAFoodDataCentralCatalog },
  ],
  exports: [FoodRepository],
})
export class FoodModule {}
