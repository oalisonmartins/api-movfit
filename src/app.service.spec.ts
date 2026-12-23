import { Test, TestingModule } from "@nestjs/testing"
import { getRedisConnectionToken, MockRedis, RedisTestModule } from "@nestjs-modules/ioredis"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { AppService } from "./app.service"

type DependencyStatus = "up" | "down"

describe("AppService", () => {
  let module: TestingModule
  let service: jest.Mocked<Pick<AppService, "check">>
  let database: jest.Mocked<Pick<PrismaService, "$queryRaw">>
  let redis: jest.Mocked<Pick<MockRedis, "ping">>

  beforeEach(async () => {
    jest.clearAllMocks()

    database = {
      $queryRaw: jest.fn(),
    }

    module = await Test.createTestingModule({
      imports: [RedisTestModule.forTest()],
      providers: [AppService, { provide: PrismaService, useValue: database }],
    }).compile()

    service = module.get(AppService)
    redis = module.get(getRedisConnectionToken())
  })

  describe("check", () => {
    it("should report a healthy application when database and Redis answer", async () => {
      const output = {
        health: true,
        database: "up" as DependencyStatus,
        redis: "up" as DependencyStatus,
      }

      redis.ping.mockResolvedValueOnce("PONG")
      database.$queryRaw.mockResolvedValueOnce([{ "?column?": 1 }])

      const result = await service.check()

      expect(redis.ping).toHaveBeenCalledTimes(1)
      expect(database.$queryRaw).toHaveBeenCalledTimes(1)
      expect(result).toEqual(output)
    })

    it("should report database as down without exposing the error", async () => {
      const output = {
        health: false,
        database: "down" as DependencyStatus,
        redis: "up" as DependencyStatus,
      }

      redis.ping.mockResolvedValueOnce("PONG")
      database.$queryRaw.mockRejectedValueOnce(new Error("connect ECONNREFUSED postgresql://user:secret@host/db"))

      const result = await service.check()

      expect(redis.ping).toHaveBeenCalledTimes(1)
      expect(database.$queryRaw).toHaveBeenCalledTimes(1)
      expect(result).toEqual(output)
    })

    it("should report Redis as down", async () => {
      const output = {
        health: false,
        database: "up" as DependencyStatus,
        redis: "down" as DependencyStatus,
      }

      redis.ping.mockRejectedValueOnce(new Error("redis down"))
      database.$queryRaw.mockResolvedValueOnce([{ "?column?": 1 }])

      const result = await service.check()

      expect(redis.ping).toHaveBeenCalledTimes(1)
      expect(database.$queryRaw).toHaveBeenCalledTimes(1)
      expect(result).toEqual(output)
    })

    it("should treat a dependency that never answer as down", async () => {
      jest.useFakeTimers()

      const output = {
        health: false,
        database: "up" as DependencyStatus,
        redis: "down" as DependencyStatus,
      }

      redis.ping.mockReturnValueOnce(new Promise(() => undefined))
      database.$queryRaw.mockResolvedValueOnce([{ "?column?": 1 }])

      const result = service.check()
      await jest.advanceTimersByTimeAsync(5000)

      expect(redis.ping).toHaveBeenCalledTimes(1)
      expect(database.$queryRaw).toHaveBeenCalledTimes(1)
      expect(result).resolves.toEqual(output)

      jest.useRealTimers()
    })
  })
})
