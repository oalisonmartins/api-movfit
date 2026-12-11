import { readdirSync } from "node:fs"
import { join } from "node:path"
import { Controller, Get, type Type } from "@nestjs/common"
import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants"
import { Reflector } from "@nestjs/core"
import {
  API_ERROR_RESPONSES_FLAGS_KEY,
  ApiErrorResponses,
  type ApiErrorResponsesFlags,
} from "src/http/decorators/api-error-responses.decorator"
import { SKIP_ONBOARDING_KEY, SkipOnboarding } from "src/http/decorators/skip-onboarding.decorator"
import { SKIP_THROTTLE_KEY } from "src/http/decorators/skip-throttle.decorator"
import { IS_PUBLIC_KEY } from "src/modules/auth/http/decorators/is-public.decorator"

const SOURCE_ROOT = join(__dirname, "..", "..")

const ROUTE_FLAGS = [
  ["public", IS_PUBLIC_KEY],
  ["skipOnboarding", SKIP_ONBOARDING_KEY],
  ["skipThrottle", SKIP_THROTTLE_KEY],
] as const

const reflector = new Reflector()

function isController(value: unknown): value is Type<unknown> {
  return typeof value === "function" && Reflect.hasMetadata(PATH_METADATA, value)
}

function listControllers(directory = SOURCE_ROOT): Type<unknown>[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name)

    if (entry.isDirectory()) {
      return listControllers(path)
    }

    if (!entry.name.endsWith(".controller.ts")) {
      return []
    }

    const exports = jest.requireActual<Record<string, unknown>>(path)

    return Object.values(exports).filter(isController)
  })
}

function findRouteViolations(controller: Type<unknown>): string[] {
  const prototype: object = controller.prototype

  return Object.getOwnPropertyNames(prototype).flatMap(name => {
    const handler: unknown = Object.getOwnPropertyDescriptor(prototype, name)?.value

    if (typeof handler !== "function" || !Reflect.hasMetadata(METHOD_METADATA, handler)) {
      return []
    }

    const routeName = `${controller.name}.${name}`

    const documented = reflector.get<ApiErrorResponsesFlags | undefined>(API_ERROR_RESPONSES_FLAGS_KEY, handler)

    if (!documented) {
      return []
    }

    return ROUTE_FLAGS.flatMap(([flag, key]) => {
      const declared = reflector.getAllAndOverride<boolean>(key, [handler, controller]) === true

      if (documented[flag] === declared) {
        return []
      }

      return [`${routeName}: ${flag} is ${declared} on the route but ${documented[flag]} in @ApiErrorResponses`]
    })
  })
}

describe("ApiErrorResponses architecture", () => {
  it("should accept correctly ordered decorators", () => {
    @Controller()
    class OrderedController {
      @ApiErrorResponses()
      @SkipOnboarding()
      @Get()
      handle() {}
    }

    expect(findRouteViolations(OrderedController)).toEqual([])
  })

  it("should detect incorrectly ordered decorators", () => {
    @Controller()
    class MisorderedController {
      @SkipOnboarding()
      @ApiErrorResponses()
      @Get()
      handle() {}
    }

    expect(findRouteViolations(MisorderedController)).toEqual([
      expect.stringContaining("MisorderedController.handle: skipOnboarding is true on the route but false"),
    ])
  })

  it("should detect undocumented class-level flags", () => {
    @SkipOnboarding()
    @Controller()
    class ClassFlagController {
      @ApiErrorResponses()
      @Get()
      handle() {}
    }

    expect(findRouteViolations(ClassFlagController)).toEqual([
      expect.stringContaining("ClassFlagController.handle: skipOnboarding is true on the route but false"),
    ])
  })

  it("should ignore routes without ApiErrorResponses", () => {
    @Controller()
    class UndocumentedController {
      @Get()
      handle() {}
    }

    expect(findRouteViolations(UndocumentedController)).toEqual([])
  })

  it("should ignore methods that are not HTTP routes", () => {
    @Controller()
    class TestController {
      helper() {}
    }

    expect(findRouteViolations(TestController)).toEqual([])
  })

  it("should ensure documented routes match their declared flags", () => {
    const controllers = listControllers()

    expect(controllers.length).toBeGreaterThan(0)
    expect(controllers.flatMap(findRouteViolations)).toEqual([])
  })
})
