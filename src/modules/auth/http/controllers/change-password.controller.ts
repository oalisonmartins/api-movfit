import { Body, Controller, HttpCode, HttpStatus, Patch } from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler/dist"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { AuthResponseDto } from "src/modules/auth/http/dtos/auth.dto"
import { ChangePasswordUseCase } from "../../application/use-cases/change-password.use-case"
import { ChangePasswordRequestDto } from "../dtos/change-password.dto"

@ApiTags("Auth")
@Controller("/auth")
export class ChangePasswordController {
  constructor(private readonly changePasswordUseCase: ChangePasswordUseCase) {}

  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses(
    {
      400: ["CURRENT_PASSWORD_REQUIRED", "HTTP_ERROR", "INCORRECT_CURRENT_PASSWORD"],
      404: ["USER_NOT_FOUND"],
    },
    { skipOnboarding: true },
  )
  @Patch("/change-password")
  @ApiOkResponse({ type: AuthResponseDto })
  @HttpCode(HttpStatus.OK)
  handle(@Body() body: ChangePasswordRequestDto) {
    return this.changePasswordUseCase.execute(body)
  }
}
