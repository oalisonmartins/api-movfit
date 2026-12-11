import { Controller, Delete, HttpCode, HttpStatus } from "@nestjs/common"
import { ApiNoContentResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"

import { DeleteProfileLocationUseCase } from "../../application/use-cases/delete-profile-location.use-case"
import { DELETE_PROFILE_LOCATION_ERRORS } from "../constants/delete-profile-location.constant"

@Controller("/profiles")
export class DeleteProfileLocationController {
  constructor(private readonly deleteProfileLocationUseCase: DeleteProfileLocationUseCase) {}

  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses(DELETE_PROFILE_LOCATION_ERRORS)
  @Delete("/me/location")
  async handle() {
    await this.deleteProfileLocationUseCase.execute()
  }
}
