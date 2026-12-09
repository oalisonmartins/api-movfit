import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, UseInterceptors } from "@nestjs/common"
import { ApiNoContentResponse, ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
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
  @ApiErrorResponses({ 403: ["INCOMPLETE_ACCOUNT"] })
  @Get("macro-targets/me")
  async getMacroTarget() {
    const output = await this.getMacroTargetUseCase.execute()

    return MacroTargetPresenter.toHttp({ output, unitSystem: this.requestContext.getUnitSystem() })
  }

  @ApiOkResponse({ type: UpdateMacroTargetSettingsResponseDto })
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 403: ["INCOMPLETE_ACCOUNT"] })
  @Patch("macro-targets/me/settings")
  async updateMacroTargetSettings(@Body() updateMacroTargetSettingsDto: UpdateMacroTargetSettingsRequestDto) {
    const settings = await this.updateMacroTargetSettingsUseCase.execute(updateMacroTargetSettingsDto)

    return { settings: MacroTargetSettingsPresenter.toHttp(settings) }
  }

  /** Aceita a nova meta sugerida pela evolução; as porções das dietas são recalculadas. */
  @ApiOkResponse({ type: MacroTargetResponseDto })
  @HttpCode(HttpStatus.OK)
  @ApiErrorResponses({
    400: ["EMPTY_MEAL", "HTTP_ERROR", "INVALID_MEAL_RECIPE", "UPLOADED_IMAGE_NOT_OWNED"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["FOOD_NOT_FOUND", "MACRO_TARGET_SUGGESTION_NOT_FOUND", "RECIPE_NOT_FOUND"],
    409: [
      "DUPLICATED_FOOD_INTO_MEAL",
      "DUPLICATED_FOOD_INTO_RECIPE",
      "DUPLICATED_MEAL_NAME",
      "DUPLICATED_RECIPE_INTO_MEAL",
      "MACRO_TARGET_SUGGESTION_NOT_PENDING",
      "MEAL_TIME_CONFLICT",
    ],
  })
  @Post("macro-targets/me/suggestions/:suggestionId/accept")
  async acceptMacroTargetSuggestion(@Param() params: RespondMacroTargetSuggestionParamDto) {
    const output = await this.acceptMacroTargetSuggestionUseCase.execute(params)

    return MacroTargetPresenter.toHttp({ output, unitSystem: this.requestContext.getUnitSystem() })
  }

  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses({
    400: ["HTTP_ERROR"],
    403: ["INCOMPLETE_ACCOUNT"],
    404: ["MACRO_TARGET_SUGGESTION_NOT_FOUND"],
    409: ["MACRO_TARGET_SUGGESTION_NOT_PENDING"],
  })
  @Post("macro-targets/me/suggestions/:suggestionId/reject")
  rejectMacroTargetSuggestion(@Param() params: RespondMacroTargetSuggestionParamDto) {
    return this.rejectMacroTargetSuggestionUseCase.execute(params)
  }
}
