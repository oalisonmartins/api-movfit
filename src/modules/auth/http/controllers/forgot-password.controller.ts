import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiNoContentResponse, ApiTags } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { ForgotPasswordUseCase } from "../../application/use-cases/forgot-password.use-case"
import { PublicRoute } from "../decorators/public-route.decorator"
import { ForgotPasswordRequestDto } from "../dtos/forgot-password.dto"

@ApiTags("Auth")
@Controller("/auth")
export class ForgotPasswordController {
  constructor(private readonly forgotPasswordUseCase: ForgotPasswordUseCase) {}

  @ApiErrorResponses({
    400: ["HTTP_ERROR"],
  })
  @PublicRoute()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @Post("/forgot-password")
  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(@Body() body: ForgotPasswordRequestDto) {
    await this.forgotPasswordUseCase.execute(body)
  }
}
