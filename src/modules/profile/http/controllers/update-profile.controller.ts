import { Body, Controller, Patch, UseInterceptors } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { UpdateProfileUseCase } from "../../application/use-cases/update-profile.use-case"
import { UPDATE_PROFILE_ERRORS } from "../constants/update-profile.constant"
import { UpdateProfileRequestDto, UpdateProfileResponseDto } from "../dtos/update-profile.dto"
import { ProfilePresenter } from "../presenters/profile.presenter"

@Controller("/profiles")
export class UpdateProfileController {
  constructor(private readonly updateProfileUseCase: UpdateProfileUseCase) {}

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @RequireUnitSystem()
  @RequireTimezone()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: UpdateProfileResponseDto })
  @ApiErrorResponses(UPDATE_PROFILE_ERRORS)
  @Patch("/me")
  async handle(@Body() body: UpdateProfileRequestDto) {
    const { profile } = await this.updateProfileUseCase.execute(body)
    return ProfilePresenter.toHttp(profile)
  }
}
