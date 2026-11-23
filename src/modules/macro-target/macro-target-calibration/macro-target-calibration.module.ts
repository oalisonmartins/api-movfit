import { Module } from "@nestjs/common"
import { DietModule } from "src/modules/diet/diet.module"
import { HealthProfileModule } from "src/modules/health-profile/health-profile.module"
import { NotificationModule } from "src/modules/notification/notification.module"
import { ProfileModule } from "src/modules/profile/profile.module"
import { WorkoutModule } from "src/modules/workout/workout.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import { MacroTargetModule } from "../macro-target.module"
import { MacroTargetSubjectService } from "./application/services/macro-target-subject.service"
import { AcceptMacroTargetSuggestionUseCase } from "./application/use-cases/accept-macro-target-suggestion.use-case"
import { CheckMacroTargetSuggestionsUseCase } from "./application/use-cases/check-macro-target-suggestions.use-case"
import { GetMacroTargetUseCase } from "./application/use-cases/get-macro-target.use-case"
import { RejectMacroTargetSuggestionUseCase } from "./application/use-cases/reject-macro-target-suggestion.use-case"
import { UpdateMacroTargetSettingsUseCase } from "./application/use-cases/update-macro-target-settings.use-case"
import { MacroTargetController } from "./http/macro-target.controller"
import { MacroTargetSuggestionCron } from "./infra/crons/macro-target-suggestion.cron"

/** Rotas da meta, permissões e sugestões pela evolução (o aceite recalcula as dietas, por isso importa `DietModule`). */
@Module({
  imports: [MacroTargetModule, DietModule, ProfileModule, WorkoutModule, HealthProfileModule, NotificationModule],
  controllers: [MacroTargetController],
  providers: [
    RequestContextService,
    MacroTargetSubjectService,
    GetMacroTargetUseCase,
    UpdateMacroTargetSettingsUseCase,
    AcceptMacroTargetSuggestionUseCase,
    RejectMacroTargetSuggestionUseCase,
    CheckMacroTargetSuggestionsUseCase,
    MacroTargetSuggestionCron,
  ],
})
export class MacroTargetCalibrationModule {}
