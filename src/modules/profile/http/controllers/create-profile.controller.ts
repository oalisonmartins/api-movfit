import { Body, Controller, Post } from "@nestjs/common"
import { ApiCreatedResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { CreateProfileUseCase } from "../../application/use-cases/create-profile.use-case"
import { CREATE_PROFILE_ERRORS } from "../constants/create-profile.constant"
import { CreateProfileRequestDto, CreateProfileResponseDto } from "../dtos/create-profile.dto"
import { ProfilePresenter } from "../presenters/profile.presenter"

@Controller("/profiles")
export class CreateProfileController {
  constructor(private readonly createProfileUseCase: CreateProfileUseCase) {}

  @ApiErrorResponses(CREATE_PROFILE_ERRORS)
  @SkipOnboarding()
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: CreateProfileResponseDto })
  @Post()
  async handle(@Body() body: CreateProfileRequestDto) {
    const { profile } = await this.createProfileUseCase.execute(body)
    return ProfilePresenter.toHttp(profile)
  }
}
