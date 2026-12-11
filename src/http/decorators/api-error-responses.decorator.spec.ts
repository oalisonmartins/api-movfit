import { readdirSync } from "node:fs"
import { join } from "node:path"
import { Controller, Get, type Type } from "@nestjs/common"
import { PATH_METADATA } from "@nestjs/common/constants"
import { Reflector } from "@nestjs/core"
import { IS_PUBLIC_KEY } from "src/modules/auth/http/decorators/is-public.decorator"
import {
  API_ERROR_RESPONSES_FLAGS_KEY,
  ApiErrorResponses,
  type ApiErrorResponsesFlags,
} from "./api-error-responses.decorator"
import { SKIP_ONBOARDING_KEY, SkipOnboarding } from "./skip-onboarding.decorator"
import { SKIP_THROTTLE_KEY } from "./skip-throttle.decorator"

const SOURCE_ROOT = join(__dirname, "..", "..")

const ROUTE_FLAGS = [
  ["public", IS_PUBLIC_KEY],
  ["skipOnboarding", SKIP_ONBOARDING_KEY],
  ["skipThrottle", SKIP_THROTTLE_KEY],
] as const

const reflector = new Reflector()

const isController = (value: unknown): value is Type => {
  return typeof value === "function" && Reflect.hasMetadata(PATH_METADATA, value)
}

function listControllers(directory = SOURCE_ROOT): Type[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name)

    if (entry.isDirectory()) {
      return listControllers(path)
    }

    if (!entry.name.endsWith(".controller.ts")) {
      return []
    }

    return Object.values(jest.requireActual<Record<string, unknown>>(path)).filter(isController)
  })
}

function findFlagMismatches(controller: Type): string[] {
  const prototype: Record<string, unknown> = controller.prototype

  return Object.getOwnPropertyNames(prototype).flatMap(name => {
    const handler = prototype[name]

    if (typeof handler !== "function") {
      return []
    }

    const documented = reflector.get<ApiErrorResponsesFlags | undefined>(API_ERROR_RESPONSES_FLAGS_KEY, handler)

    if (!documented) {
      return []
    }

    return ROUTE_FLAGS.flatMap(([flag, key]) => {
      const declared = reflector.getAllAndOverride<boolean>(key, [handler, controller]) === true

      if (documented[flag] === declared) {
        return []
      }

      return [
        `${controller.name}.${name}: ${flag} é ${declared} na rota, mas ${documented[flag]} no @ApiErrorResponses (declare o decorator no método, abaixo do @ApiErrorResponses)`,
      ]
    })
  })
}

describe("ApiErrorResponses", () => {
  it("should document the flags declared below it", () => {
    @Controller()
    class OrderedController {
      @ApiErrorResponses()
      @SkipOnboarding()
      @Get()
      handle() {}
    }

    const flags = Reflect.getMetadata(API_ERROR_RESPONSES_FLAGS_KEY, OrderedController.prototype.handle)

    expect(flags).toEqual({ public: false, skipOnboarding: true, skipThrottle: false })
    expect(findFlagMismatches(OrderedController)).toEqual([])
  })

  it("should report a flag declared above it", () => {
    @Controller()
    class MisorderedController {
      @SkipOnboarding()
      @ApiErrorResponses()
      @Get()
      handle() {}
    }

    expect(findFlagMismatches(MisorderedController)).toEqual([
      expect.stringContaining("MisorderedController.handle: skipOnboarding é true na rota, mas false"),
    ])
  })

  it("should report a flag declared on the class", () => {
    @SkipOnboarding()
    @Controller()
    class ClassFlagController {
      @ApiErrorResponses()
      @Get()
      handle() {}
    }

    expect(findFlagMismatches(ClassFlagController)).toEqual([
      expect.stringContaining("ClassFlagController.handle: skipOnboarding é true na rota, mas false"),
    ])
  })

  it("should document the same flags declared on every controller route", () => {
    const controllers = listControllers()

    expect(controllers.length).toBeGreaterThan(0)
    expect(controllers.flatMap(findFlagMismatches)).toEqual([])
  })
})
