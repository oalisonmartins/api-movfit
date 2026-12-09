import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Post, Put, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler/dist"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"

import { RequireTimezone } from "src/http/decorators/require-timezone.decorator"
import { RequireUnitSystem } from "src/http/decorators/require-unit-system.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { ProfileContextInterceptor } from "src/http/interceptors/profile-context.interceptor"
import { CreateProfileUseCase } from "src/modules/profile/application/use-cases/create-profile.use-case"
import { UpdateProfileUseCase } from "src/modules/profile/application/use-cases/update-profile.use-case"
import { CreateProfileRequestDto, CreateProfileResponseDto } from "src/modules/profile/http/dtos/create-profile.dto"
import { UpdateProfileRequestDto, UpdateProfileResponseDto } from "src/modules/profile/http/dtos/update-profile.dto"
import { DeleteProfileLocationUseCase } from "../application/use-cases/delete-profile-location.use-case"
import { GetProfileUseCase } from "../application/use-cases/get-profile.use-case"
import { UpdateProfileLocationUseCase } from "../application/use-cases/update-profile-location.use-case"
import { GetProfileResponseDto } from "./dtos/get-profile.dto"
import { UpdateProfileLocationRequestDto } from "./dtos/update-profile-location.dto"
import { ProfilePresenter } from "./presenters/profile.presenter"

@Controller()
export class ProfileController {
  constructor(
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly createProfileUseCase: CreateProfileUseCase,
    private readonly updateProfileUseCase: UpdateProfileUseCase,
    private readonly updateProfileLocationUseCase: UpdateProfileLocationUseCase,
    private readonly deleteProfileLocationUseCase: DeleteProfileLocationUseCase,
  ) {}

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiOkResponse({ type: GetProfileResponseDto })
  @ApiErrorResponses({ 404: ["PROFILE_NOT_FOUND"] })
  @Get("profiles/me")
  async getProfile() {
    const { profile } = await this.getProfileUseCase.execute()

    return { profile: ProfilePresenter.toHttp(profile) }
  }

  @SkipOnboarding()
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: CreateProfileResponseDto })
  @ApiErrorResponses(
    {
      400: ["HTTP_ERROR", "INVALID_BIRTH_DATE", "INVALID_HEIGHT", "INVALID_TARGET_DATE", "INVALID_WEIGHT"],
      409: ["PROFILE_ALREADY_EXISTS"],
    },
    { skipOnboarding: true },
  )
  @Post("profiles")
  async createProfile(@Body() createProfileDto: CreateProfileRequestDto) {
    const { profile } = await this.createProfileUseCase.execute(createProfileDto)

    return { profile: ProfilePresenter.toHttp(profile) }
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @RequireUnitSystem()
  @RequireTimezone()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: UpdateProfileResponseDto })
  @ApiErrorResponses({
    400: ["HTTP_ERROR", "INVALID_BIRTH_DATE", "INVALID_HEIGHT", "INVALID_TARGET_DATE", "INVALID_WEIGHT"],
    403: ["INCOMPLETE_ACCOUNT"],
  })
  @Patch("profiles/me")
  async updateProfile(@Body() updateProfileDto: UpdateProfileRequestDto) {
    const { profile } = await this.updateProfileUseCase.execute(updateProfileDto)

    return { profile: ProfilePresenter.toHttp(profile) }
  }

  /** Localização aproximada enviada pelo app (com permissão), usada só para ajustar a meta de água ao clima. */
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses({ 400: ["HTTP_ERROR"], 404: ["PROFILE_NOT_FOUND"] })
  @Put("profiles/me/location")
  updateProfileLocation(@Body() updateProfileLocationDto: UpdateProfileLocationRequestDto) {
    return this.updateProfileLocationUseCase.execute(updateProfileLocationDto)
  }

  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiErrorResponses({ 404: ["PROFILE_NOT_FOUND"] })
  @Delete("profiles/me/location")
  deleteProfileLocation() {
    return this.deleteProfileLocationUseCase.execute()
  }
}
