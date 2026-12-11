import { Controller, Get } from "@nestjs/common"
import { ApiOkResponse } from "@nestjs/swagger"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { GetUserDetailsUseCase } from "../../application/use-cases/get-user-details.use-case"
import { GET_USER_DETAILS_ERRORS } from "../constants/get-user-details.constant"
import { GetUserDetailsResponseDto } from "../dtos/get-user-details.dto"
import { UserDetailsPresenter } from "../presenters/user-details.presenter"

@Controller("/users")
export class GetUserDetailsController {
  constructor(private readonly getUserDetailsUseCase: GetUserDetailsUseCase) {}

  @ApiErrorResponses(GET_USER_DETAILS_ERRORS)
  @ApiOkResponse({ type: GetUserDetailsResponseDto })
  @Get("/me")
  async handle() {
    const userDetails = await this.getUserDetailsUseCase.execute()
    return UserDetailsPresenter.toHttp(userDetails)
  }
}
