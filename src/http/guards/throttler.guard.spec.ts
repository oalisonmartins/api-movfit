import { Controller, type ExecutionContext, Get } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { Throttle, ThrottlerStorageService } from "@nestjs/throttler"
import { RateLimitExceededError } from "src/application/errors/rate-limit-exceeded.error"
import { AppThrottlerGuard } from "./throttler.guard"

@Controller()
class FakeController {
  @Get()
  plain() {}

  @Throttle({ auth: { ttl: 60000, limit: 2 } })
  @Get()
  signin() {}
}

const makeSut = async () => {
  const storage = new ThrottlerStorageService()
  const guard = new AppThrottlerGuard(
    [
      { ttl: 60000, limit: 3 },
      { name: "auth", ttl: 60000, limit: 1 },
    ],
    storage,
    new Reflector(),
  )
  await guard.onModuleInit()

  return { guard, storage }
}

const makeContext = (handler: keyof FakeController, request: Record<string, unknown>) =>
  ({
    getHandler: () => FakeController.prototype[handler],
    getClass: () => FakeController,
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => ({ header: jest.fn() }),
    }),
  }) as unknown as ExecutionContext

const callTimes = async (guard: AppThrottlerGuard, context: ExecutionContext, times: number) => {
  for (let call = 0; call < times; call++) {
    await guard.canActivate(context)
  }
}

describe("AppThrottlerGuard", () => {
  let storage: ThrottlerStorageService

  afterEach(() => {
    storage.onApplicationShutdown()
  })

  it("applies only the default throttler on routes without a named throttle", async () => {
    const sut = await makeSut()
    storage = sut.storage
    const context = makeContext("plain", { ip: "1.1.1.1" })

    await callTimes(sut.guard, context, 3)

    await expect(sut.guard.canActivate(context)).rejects.toBeInstanceOf(RateLimitExceededError)
  })

  it("applies the named throttler declared on the route", async () => {
    const sut = await makeSut()
    storage = sut.storage
    const context = makeContext("signin", { ip: "1.1.1.1" })

    await callTimes(sut.guard, context, 2)

    await expect(sut.guard.canActivate(context)).rejects.toBeInstanceOf(RateLimitExceededError)
  })

  it("tracks authenticated users by id instead of ip", async () => {
    const sut = await makeSut()
    storage = sut.storage

    await callTimes(sut.guard, makeContext("plain", { ip: "1.1.1.1", user: { id: "user-1" } }), 3)

    await expect(sut.guard.canActivate(makeContext("plain", { ip: "1.1.1.1", user: { id: "user-2" } }))).resolves.toBe(
      true,
    )
    await expect(
      sut.guard.canActivate(makeContext("plain", { ip: "1.1.1.1", user: { id: "user-1" } })),
    ).rejects.toBeInstanceOf(RateLimitExceededError)
  })
})
