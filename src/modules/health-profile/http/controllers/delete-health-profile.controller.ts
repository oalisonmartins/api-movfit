import { Controller, Delete, HttpCode, HttpStatus, UseInterceptors } from "@nestjs/common"
import { ApiNoContentResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { DeleteHealthProfileUseCase } from "../../application/use-cases/delete-health-profile.use-case"
import { DELETE_HEALTH_PROFILE_ERRORS } from "../constants/delete-health-profile.constant"

@Controller("/health-profiles")
export class DeleteHealthProfileController {
  constructor(private readonly deleteHealthProfileUseCase: DeleteHealthProfileUseCase) {}

  @RequireUnitSystem()
  @RequireTimezone()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses(DELETE_HEALTH_PROFILE_ERRORS)
  @Delete("/me")
  async handle() {
    await this.deleteHealthProfileUseCase.execute()
  }
}
