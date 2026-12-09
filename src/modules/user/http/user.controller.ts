import { Controller, Delete, Get, Header, HttpCode, HttpStatus } from "@nestjs/common"
import { ApiNoContentResponse, ApiOkResponse, ApiOperation } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"

import { DeleteAccountUseCase } from "../application/use-cases/delete-account.use-case"
import { ExportUserDataUseCase } from "../application/use-cases/export-user-data.use-case"
import { GetMeUseCase } from "../application/use-cases/get-me.use-case"
import { GetMeResponseDto } from "./dtos/get-me.dto"
import { GetMePresenter } from "./presenters/get-me.presenter"
import { UserDataExportPresenter } from "./presenters/user-data-export.presenter"

@Controller("users")
export class UserController {
  constructor(
    private readonly getMeUseCase: GetMeUseCase,
    private readonly deleteAccountUseCase: DeleteAccountUseCase,
    private readonly exportUserDataUseCase: ExportUserDataUseCase,
  ) {}

  @ApiOkResponse({ type: GetMeResponseDto })
  @ApiErrorResponses({ 403: ["INCOMPLETE_ACCOUNT"], 404: ["USER_NOT_FOUND"] })
  @Get("me")
  async getMe() {
    const { user, profile } = await this.getMeUseCase.execute()

    return { user: GetMePresenter.toHttp({ user, profile }) }
  }

  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiOperation({
    summary: "Exclui a conta do usuário autenticado",
    description:
      "Apaga definitivamente o usuário e todos os dados ligados a ele. Todos os tokens emitidos deixam de valer, porque a autenticação e o refresh procuram o usuário.",
  })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses({ 404: ["USER_NOT_FOUND"] }, { skipOnboarding: true })
  @Delete("me")
  async deleteAccount(): Promise<void> {
    await this.deleteAccountUseCase.execute()
  }

  @SkipOnboarding()
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiOperation({
    summary: "Exporta todos os dados do usuário em JSON",
    description:
      "Conta, perfil, preferências, peso, medidas, hidratação, alimentação, dietas, receitas, planos, sessões de treino e tipos de série personalizados. Medidas no sistema métrico, como gravadas.",
  })
  @ApiOkResponse({ description: "JSON com formatVersion, exportedAt e os dados do usuário" })
  @Header("Cache-Control", "no-store")
  @Header("Content-Disposition", 'attachment; filename="movfit-dados.json"')
  @ApiOkResponse({
    description: "JSON file with the data of the user",
    schema: { type: "object", additionalProperties: true },
  })
  @ApiErrorResponses({ 404: ["USER_NOT_FOUND"] }, { skipOnboarding: true })
  @Get("me/export")
  async exportData() {
    const userDataExport = await this.exportUserDataUseCase.execute()

    return UserDataExportPresenter.toHttp(userDataExport)
  }
}
