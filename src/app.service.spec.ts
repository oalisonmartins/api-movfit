import type Redis from "ioredis"
import type { PrismaService } from "src/infra/database/prisma/prisma.service"
import { AppService } from "./app.service"

jest.mock("src/infra/database/prisma/prisma.service", () => ({ PrismaService: class {} }))

describe("AppService", () => {
  const queryRaw = jest.fn()
  const ping = jest.fn()
  const service = new AppService({ $queryRaw: queryRaw } as unknown as PrismaService, { ping } as unknown as Redis)

  beforeEach(() => {
    queryRaw.mockResolvedValue([{ "?column?": 1 }])
    ping.mockResolvedValue("PONG")
  })

  it("reports a healthy application when database and Redis answer", async () => {
    await expect(service.check()).resolves.toEqual({ health: true, database: "up", redis: "up" })
  })

  it("reports the database as down without exposing the error", async () => {
    queryRaw.mockRejectedValue(new Error("connect ECONNREFUSED postgresql://user:secret@host/db"))

    const result = await service.check()

    expect(result).toEqual({ health: false, database: "down", redis: "up" })
  })

  it("reports Redis as down", async () => {
    ping.mockRejectedValue(new Error("redis down"))

    await expect(service.check()).resolves.toEqual({ health: false, database: "up", redis: "down" })
  })

  it("treats a dependency that never answers as down", async () => {
    jest.useFakeTimers()
    ping.mockReturnValue(new Promise(() => undefined))

    const pending = service.check()
    await jest.advanceTimersByTimeAsync(5_000)

    await expect(pending).resolves.toEqual({ health: false, database: "up", redis: "down" })
    jest.useRealTimers()
  })
})
