import { Controller, Delete, HttpCode, HttpStatus } from "@nestjs/common"
import { ApiNoContentResponse, ApiOperation } from "@nestjs/swagger"
import { Throttle } from "@nestjs/throttler"
import { ApiErrorResponses } from "src/http/decorators/api-error-responses.decorator"
import { SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { DeleteUserAccountUseCase } from "../../application/use-cases/delete-user-account.use-case"
import { DELETE_USER_API_OPERATION, DELETE_USER_ERRORS } from "../constants/delete-user-account.constant"

@Controller("/users")
export class DeleteUserAccountController {
  constructor(private readonly deleteUserAccountUseCase: DeleteUserAccountUseCase) {}

  @ApiErrorResponses(DELETE_USER_ERRORS)
  @SkipOnboarding()
  @Throttle({ auth: { ttl: 60000, limit: 5 } })
  @ApiOperation(DELETE_USER_API_OPERATION)
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("/me")
  async handle() {
    await this.deleteUserAccountUseCase.execute()
  }
}
