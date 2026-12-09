import { AppController } from "./app.controller"
import type { AppService } from "./app.service"

jest.mock("src/infra/database/prisma/prisma.service", () => ({ PrismaService: class {} }))

describe("AppController", () => {
  const status = jest.fn()
  const reply = { status }

  it("answers 503 when a dependency is down", async () => {
    const down = { health: false, database: "down", redis: "up" }
    const controller = new AppController({ check: jest.fn().mockResolvedValue(down) } as unknown as AppService)

    await expect(controller.healthCheck(reply)).resolves.toEqual(down)
    expect(status).toHaveBeenCalledWith(503)
  })

  it("keeps 200 when everything is up", async () => {
    status.mockClear()
    const up = { health: true, database: "up", redis: "up" }
    const controller = new AppController({ check: jest.fn().mockResolvedValue(up) } as unknown as AppService)

    await controller.healthCheck(reply)

    expect(status).not.toHaveBeenCalled()
  })
})
