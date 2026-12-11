import { Controller, Get, Header } from "@nestjs/common"
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { ExportUserDataUseCase } from "../../application/use-cases/export-user-data.use-case"
import { EXPORT_USER_DATA_API_OPERATION, EXPORT_USER_DATA_ERRORS } from "../constants/export-user-data.constant"
import { UserDataExportPresenter } from "../presenters/user-data-export.presenter"

@Controller("/users")
export class ExportUserDataController {
  constructor(private readonly exportUserDataUseCase: ExportUserDataUseCase) {}

  @ApiErrorResponses(EXPORT_USER_DATA_ERRORS)
  @SkipOnboarding()
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiOperation(EXPORT_USER_DATA_API_OPERATION)
  @ApiOkResponse({
    description: "JSON file with the data of the user",
    schema: { type: "object", additionalProperties: true },
  })
  @Header("Cache-Control", "no-store")
  @Header("Content-Disposition", 'attachment; filename="movfit-dados.json"')
  @Get("/me/export")
  async handle() {
    const userDataExport = await this.exportUserDataUseCase.execute()
    return UserDataExportPresenter.toHttp(userDataExport)
  }
}
