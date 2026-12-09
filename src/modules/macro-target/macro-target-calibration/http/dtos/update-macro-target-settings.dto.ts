import { IsBoolean } from "class-validator"
import { IsOptionalNotNull } from "src/shared/decorators/is-optional-not-null.decorator"
import type { UpdateMacroTargetSettingsUseCaseInput } from "../../application/types/update-macro-target-settings.type"
import { MacroTargetSettingsDto } from "./macro-target.dto"

export class UpdateMacroTargetSettingsRequestDto implements UpdateMacroTargetSettingsUseCaseInput {
  @IsOptionalNotNull()
  @IsBoolean()
  allowsEvolutionSuggestions?: boolean

  @IsOptionalNotNull()
  @IsBoolean()
  usesTrainingDayTargets?: boolean
}

export class UpdateMacroTargetSettingsResponseDto {
  settings!: MacroTargetSettingsDto
}
