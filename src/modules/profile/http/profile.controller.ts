import { Body, Controller, HttpCode, HttpStatus, Patch, Post } from "@nestjs/common"
import { ApiCreatedResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler/dist"
import { SkipOnboarding } from "src/common/decorators/skip-onboarding.decorator"
import { UpdateProfileUseCase } from "src/modules/profile/application/usecases/update-profile.usecase"
import { UpdateProfileRequestDto, UpdateProfileResponseDto } from "src/modules/profile/http/dtos/update-profile.dto"
import { CreateProfileUseCase } from "../application/usecases/create-profile.usecase"
import { CreateProfileRequestDto, CreateProfileResponseDto } from "./dtos/create-profile.dto"

@Controller("profiles")
export class ProfileController {
  constructor(
    private readonly createProfileUseCase: CreateProfileUseCase,
    private readonly updateProfileUseCase: UpdateProfileUseCase,
  ) {}

  @SkipOnboarding()
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: CreateProfileResponseDto })
  @Post()
  createProfile(@Body() createProfileDto: CreateProfileRequestDto) {
    return this.createProfileUseCase.execute(createProfileDto)
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: UpdateProfileResponseDto })
  @Patch()
  updateProfile(@Body() updateProfileDto: UpdateProfileRequestDto) {
    return this.updateProfileUseCase.execute(updateProfileDto)
  }
}
