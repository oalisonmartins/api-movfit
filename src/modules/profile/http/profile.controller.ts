import { Body, Controller, HttpCode, HttpStatus, Patch, UseGuards } from "@nestjs/common";
import { ApiCreatedResponse } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler/dist";
import { JwtAuthGuard } from "src/common/guards/jwt-auth.guard";
import { OnboardingGuard } from "src/common/guards/onboarding.guard";
import { UpdateProfileRequestDto, UpdateProfileResponseDto } from "src/modules/profile/http/dtos/update-profile.dto";
import { UpdateProfileUsecase } from "src/modules/profile/application/usecases/update-profile.usecase";

@UseGuards(JwtAuthGuard, OnboardingGuard)
@Controller("profile")
export class ProfileController {
  constructor(private readonly updateProfileUsecase: UpdateProfileUsecase) {}

  @Throttle({ heavy: { ttl: 60000, limit: 5 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: UpdateProfileResponseDto })
  @Patch()
  updateProfile(@Body() body: UpdateProfileRequestDto) {
    return this.updateProfileUsecase.execute(body);
  }
}
