import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiOkResponse } from "@nestjs/swagger";
import { JwtAuthGuard } from "src/common/guards/jwt-auth.guard";

import { GetMeUsecase } from "../application/usecases/get-me.usecase";
import { GetMeResponseDto } from "./dtos/get-me.dto";

@UseGuards(JwtAuthGuard)
@Controller("users")
export class UserController {
  constructor(private readonly getMeUsecase: GetMeUsecase) {}

  @ApiOkResponse({ type: GetMeResponseDto })
  @Get("me")
  getMe() {
    return this.getMeUsecase.execute();
  }
}
