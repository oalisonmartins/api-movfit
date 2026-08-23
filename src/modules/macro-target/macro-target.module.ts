import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { MacroTargetService } from "./application/services/macro-target.service"
import { MacroTargetRepository } from "./domain/repositories/macro-target.repository"
import { PrismaMacroTargetRepository } from "./infra/repositories/prisma-macro-target.repository"

@Module({
  imports: [DatabaseModule],
  providers: [
    MacroTargetService,
    {
      provide: MacroTargetRepository,
      useClass: PrismaMacroTargetRepository,
    },
  ],
  exports: [MacroTargetService, MacroTargetRepository],
})
export class MacroTargetModule {}
