import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { ApiNoContentResponse, ApiTags } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { SignoutUseCase } from "../../application/use-cases/signout.use-case"
import { SignoutRequestDto } from "../dtos/signout.dto"

@ApiTags("Auth")
@Controller("/auth")
export class SignoutController {
  constructor(private readonly signoutUseCase: SignoutUseCase) {}

  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiErrorResponses(
    {
      400: ["HTTP_ERROR"],
      401: ["INVALID_JWT"],
    },
    { skipOnboarding: true },
  )
  @Post("/signout")
  @ApiNoContentResponse({})
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(@Body() body: SignoutRequestDto) {
    await this.signoutUseCase.execute(body)
  }
}
