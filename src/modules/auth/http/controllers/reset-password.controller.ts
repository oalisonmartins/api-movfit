import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiNoContentResponse, ApiTags } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { ResetPasswordUseCase } from "../../application/use-cases/reset-password.use-case"
import { PublicRoute } from "../decorators/public-route.decorator"
import { ResetPasswordRequestDto } from "../dtos/reset-password.dto"

@ApiTags("Auth")
@Controller("/auth")
export class ResetPasswordController {
  constructor(private readonly resetPasswordUseCase: ResetPasswordUseCase) {}

  @PublicRoute()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses(
    {
      400: ["HTTP_ERROR"],
      401: ["INVALID_JWT", "REVOKED_JWT"],
      404: ["USER_NOT_FOUND"],
    },
    { public: true, skipOnboarding: true },
  )
  @Post("/reset-password")
  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(@Body() body: ResetPasswordRequestDto) {
    await this.resetPasswordUseCase.execute(body)
  }
}
