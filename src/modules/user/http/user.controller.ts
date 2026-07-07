import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse } from "@nestjs/swagger";

import { GetMeUsecase } from "../application/usecases/get-me.usecase";
import { GetMeResponseDto } from "./dtos/get-me.dto";

@Controller("users")
export class UserController {
  constructor(private readonly getMeUsecase: GetMeUsecase) {}

  @ApiOkResponse({ type: GetMeResponseDto })
  @Get("me")
  getMe() {
    return this.getMeUsecase.execute();
  }
}
