import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { MacroTargetService } from "./application/services/macro-target.service"
import { EvolutionDataRepository } from "./domain/repositories/evolution-data.repository"
import { MacroTargetRepository } from "./domain/repositories/macro-target.repository"
import { MacroTargetContextRepository } from "./domain/repositories/macro-target-context.repository"
import { MacroTargetSettingsRepository } from "./domain/repositories/macro-target-settings.repository"
import { MacroTargetSuggestionRepository } from "./domain/repositories/macro-target-suggestion.repository"
import { PrismaEvolutionDataRepository } from "./infra/repositories/prisma-evolution-data.repository"
import { PrismaMacroTargetRepository } from "./infra/repositories/prisma-macro-target.repository"
import { PrismaMacroTargetContextRepository } from "./infra/repositories/prisma-macro-target-context.repository"
import { PrismaMacroTargetSettingsRepository } from "./infra/repositories/prisma-macro-target-settings.repository"
import { PrismaMacroTargetSuggestionRepository } from "./infra/repositories/prisma-macro-target-suggestion.repository"

/**
 * Núcleo da meta de macros (cálculo e persistência), sem dependência de outros módulos de domínio: é importado
 * pela dieta e pela alimentação. Rotas, sugestões por evolução e o cron ficam em `MacroTargetCalibrationModule`.
 */
@Module({
  imports: [DatabaseModule],
  providers: [
    MacroTargetService,
    { provide: MacroTargetRepository, useClass: PrismaMacroTargetRepository },
    { provide: MacroTargetContextRepository, useClass: PrismaMacroTargetContextRepository },
    { provide: MacroTargetSettingsRepository, useClass: PrismaMacroTargetSettingsRepository },
    { provide: MacroTargetSuggestionRepository, useClass: PrismaMacroTargetSuggestionRepository },
    { provide: EvolutionDataRepository, useClass: PrismaEvolutionDataRepository },
  ],
  exports: [
    MacroTargetService,
    MacroTargetRepository,
    MacroTargetSettingsRepository,
    MacroTargetSuggestionRepository,
    EvolutionDataRepository,
  ],
})
export class MacroTargetModule {}
