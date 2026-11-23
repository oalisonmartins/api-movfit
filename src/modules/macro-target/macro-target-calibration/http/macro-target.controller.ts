import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, UseInterceptors } from "@nestjs/common"
import { ApiNoContentResponse, ApiOkResponse } from "@nestjs/swagger"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { RequestContextService } from "src/shared/context/request-context.service"
import { AcceptMacroTargetSuggestionUseCase } from "../application/use-cases/accept-macro-target-suggestion.use-case"
import { GetMacroTargetUseCase } from "../application/use-cases/get-macro-target.use-case"
import { RejectMacroTargetSuggestionUseCase } from "../application/use-cases/reject-macro-target-suggestion.use-case"
import { UpdateMacroTargetSettingsUseCase } from "../application/use-cases/update-macro-target-settings.use-case"
import { MacroTargetResponseDto } from "./dtos/macro-target.dto"
import { RespondMacroTargetSuggestionParamDto } from "./dtos/respond-macro-target-suggestion.dto"
import {
  UpdateMacroTargetSettingsRequestDto,
  UpdateMacroTargetSettingsResponseDto,
} from "./dtos/update-macro-target-settings.dto"
import { MacroTargetPresenter } from "./presenters/macro-target.presenter"
import { MacroTargetSettingsPresenter } from "./presenters/macro-target-settings.presenter"

@RequireUnitSystem()
@UseInterceptors(ProfileContextInterceptor)
@Controller()
export class MacroTargetController {
  constructor(
    private readonly getMacroTargetUseCase: GetMacroTargetUseCase,
    private readonly updateMacroTargetSettingsUseCase: UpdateMacroTargetSettingsUseCase,
    private readonly acceptMacroTargetSuggestionUseCase: AcceptMacroTargetSuggestionUseCase,
    private readonly rejectMacroTargetSuggestionUseCase: RejectMacroTargetSuggestionUseCase,
    private readonly requestContext: RequestContextService,
  ) {}

  @ApiOkResponse({ type: MacroTargetResponseDto })
  @Get("me/macro-target")
  async getMacroTarget() {
    const output = await this.getMacroTargetUseCase.execute()

    return MacroTargetPresenter.toHttp({ output, unitSystem: this.requestContext.getUnitSystem() })
  }

  @ApiOkResponse({ type: UpdateMacroTargetSettingsResponseDto })
  @Patch("me/macro-target/settings")
  async updateMacroTargetSettings(@Body() updateMacroTargetSettingsDto: UpdateMacroTargetSettingsRequestDto) {
    const settings = await this.updateMacroTargetSettingsUseCase.execute(updateMacroTargetSettingsDto)

    return { settings: MacroTargetSettingsPresenter.toHttp(settings) }
  }

  /** Aceita a nova meta sugerida pela evolução; as porções das dietas são recalculadas. */
  @ApiOkResponse({ type: MacroTargetResponseDto })
  @HttpCode(HttpStatus.OK)
  @Post("me/macro-target/suggestions/:suggestionId/accept")
  async acceptMacroTargetSuggestion(@Param() params: RespondMacroTargetSuggestionParamDto) {
    const output = await this.acceptMacroTargetSuggestionUseCase.execute(params)

    return MacroTargetPresenter.toHttp({ output, unitSystem: this.requestContext.getUnitSystem() })
  }

  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("me/macro-target/suggestions/:suggestionId/reject")
  rejectMacroTargetSuggestion(@Param() params: RespondMacroTargetSuggestionParamDto) {
    return this.rejectMacroTargetSuggestionUseCase.execute(params)
  }
}
