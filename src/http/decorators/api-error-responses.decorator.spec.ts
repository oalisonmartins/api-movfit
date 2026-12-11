import { Controller, Get } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import {
  API_ERROR_RESPONSES_FLAGS_KEY,
  ApiErrorResponses,
  type ApiErrorResponsesFlags,
} from "./api-error-responses.decorator"
import { SkipOnboarding } from "./skip-onboarding.decorator"

const reflector = new Reflector()

describe("ApiErrorResponses", () => {
  it("should document flags declared below it", () => {
    @Controller()
    class TestController {
      @ApiErrorResponses()
      @SkipOnboarding()
      @Get()
      handle() {}
    }

    const flags = reflector.get<ApiErrorResponsesFlags>(API_ERROR_RESPONSES_FLAGS_KEY, TestController.prototype.handle)

    expect(flags).toStrictEqual({
      public: false,
      skipOnboarding: true,
      skipThrottle: false,
    })
  })

  it("should document default flags when no flags are declared", () => {
    @Controller()
    class TestController {
      @ApiErrorResponses()
      @Get()
      handle() {}
    }

    const flags = reflector.get<ApiErrorResponsesFlags>(API_ERROR_RESPONSES_FLAGS_KEY, TestController.prototype.handle)

    expect(flags).toStrictEqual({
      public: false,
      skipOnboarding: false,
      skipThrottle: false,
    })
  })
})
