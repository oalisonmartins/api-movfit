import { Controller, Get } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { GetProfileUseCase } from "../../application/use-cases/get-profile.use-case"
import { GET_PROFILE_ERRORS } from "../constants/get-profile.constant"
import { GetProfileResponseDto } from "../dtos/get-profile.dto"
import { ProfilePresenter } from "../presenters/profile.presenter"

@Controller("/profiles")
export class GetProfileController {
  constructor(private readonly getProfileUseCase: GetProfileUseCase) {}

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiOkResponse({ type: GetProfileResponseDto })
  @ApiErrorResponses(GET_PROFILE_ERRORS)
  @Get("/me")
  async handle() {
    const { profile } = await this.getProfileUseCase.execute()
    return ProfilePresenter.toHttp(profile)
  }
}
