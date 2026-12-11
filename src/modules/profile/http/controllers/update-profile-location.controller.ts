import { Body, Controller, HttpCode, HttpStatus, Put } from "@nestjs/common"
import { ApiNoContentResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { UpdateProfileLocationUseCase } from "../../application/use-cases/update-profile-location.use-case"
import { UPDATE_PROFILE_LOCATION_ERRORS } from "../constants/update-profile-location.constant"
import { UpdateProfileLocationRequestDto } from "../dtos/update-profile-location.dto"

@Controller("/profiles")
export class UpdateProfileLocationController {
  constructor(private readonly updateProfileLocationUseCase: UpdateProfileLocationUseCase) {}

  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses(UPDATE_PROFILE_LOCATION_ERRORS)
  @Put("/me/location")
  async handle(@Body() body: UpdateProfileLocationRequestDto) {
    await this.updateProfileLocationUseCase.execute(body)
  }
}
