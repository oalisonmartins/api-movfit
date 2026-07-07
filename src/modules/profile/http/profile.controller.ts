import { Body, Controller, HttpCode, HttpStatus, Patch } from "@nestjs/common";
import { ApiCreatedResponse } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler/dist";
import { UpdateProfileUsecase } from "src/modules/profile/application/usecases/update-profile.usecase";
import { UpdateProfileRequestDto, UpdateProfileResponseDto } from "src/modules/profile/http/dtos/update-profile.dto";

@Controller("profiles")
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
