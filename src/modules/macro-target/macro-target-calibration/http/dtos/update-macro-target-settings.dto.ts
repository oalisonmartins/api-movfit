import { IsBoolean, IsOptional } from "class-validator"
import type { UpdateMacroTargetSettingsUseCaseInput } from "../../application/types/update-macro-target-settings.type"
import { MacroTargetSettingsDto } from "./macro-target.dto"

export class UpdateMacroTargetSettingsRequestDto implements UpdateMacroTargetSettingsUseCaseInput {
  @IsOptional()
  @IsBoolean()
  allowsEvolutionSuggestions?: boolean

  @IsOptional()
  @IsBoolean()
  usesTrainingDayTargets?: boolean
}

export class UpdateMacroTargetSettingsResponseDto {
  settings: MacroTargetSettingsDto
}
