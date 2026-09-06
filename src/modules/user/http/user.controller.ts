import { Controller, Get } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"

import { GetMeUseCase } from "../application/use-cases/get-me.use-case"
import { GetMeResponseDto } from "./dtos/get-me.dto"

@Controller("users")
export class UserController {
  constructor(private readonly getMeUseCase: GetMeUseCase) {}

  @ApiOkResponse({ type: GetMeResponseDto })
  @Get("me")
  getMe() {
    return this.getMeUseCase.execute()
  }
}
