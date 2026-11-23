import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Patch, Post, Put, UseInterceptors } from "@nestjs/common"
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler/dist"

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
  @Get("profiles/me")
  getProfile() {
    return this.getProfileUseCase.execute()
  }

  @SkipOnboarding()
  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @ApiCreatedResponse({ type: CreateProfileResponseDto })
  @Post("profiles")
  createProfile(@Body() createProfileDto: CreateProfileRequestDto) {
    return this.createProfileUseCase.execute(createProfileDto)
  }

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @RequireUnitSystem()
  @RequireTimezone()
  @UseInterceptors(ProfileContextInterceptor)
  @ApiOkResponse({ type: UpdateProfileResponseDto })
  @Patch("profiles/me")
  updateProfile(@Body() updateProfileDto: UpdateProfileRequestDto) {
    return this.updateProfileUseCase.execute(updateProfileDto)
  }

  /** Localização aproximada enviada pelo app (com permissão), usada só para ajustar a meta de água ao clima. */
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Put("profiles/me/location")
  updateProfileLocation(@Body() updateProfileLocationDto: UpdateProfileLocationRequestDto) {
    return this.updateProfileLocationUseCase.execute(updateProfileLocationDto)
  }

  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("profiles/me/location")
  deleteProfileLocation() {
    return this.deleteProfileLocationUseCase.execute()
  }
}
