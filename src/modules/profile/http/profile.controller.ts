import { Body, Controller, HttpCode, HttpStatus, Patch, Post } from "@nestjs/common"
import { ApiCreatedResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler/dist"

import { SkipOnboarding } from "src/common/decorators/skip-onboarding.decorator"
import { CreateProfileUseCase } from "src/modules/profile/application/use-cases/create-profile.use-case"
import { UpdateProfileUseCase } from "src/modules/profile/application/use-cases/update-profile.use-case"
import { CreateProfileRequestDto, CreateProfileResponseDto } from "src/modules/profile/http/dtos/create-profile.dto"
import { UpdateProfileRequestDto, UpdateProfileResponseDto } from "src/modules/profile/http/dtos/update-profile.dto"

@Controller()
export class ProfileController {
  constructor(
    private readonly createProfileUseCase: CreateProfileUseCase,
    private readonly updateProfileUseCase: UpdateProfileUseCase,
  ) {}

  @SkipOnboarding()
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: CreateProfileResponseDto })
  @Post("profiles")
  createProfile(@Body() createProfileDto: CreateProfileRequestDto) {
    return this.createProfileUseCase.execute(createProfileDto)
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: UpdateProfileResponseDto })
  @Patch("me/profile")
  updateProfile(@Body() updateProfileDto: UpdateProfileRequestDto) {
    return this.updateProfileUseCase.execute(updateProfileDto)
  }
}
