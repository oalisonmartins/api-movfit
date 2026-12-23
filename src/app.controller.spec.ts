import { Test, TestingModule } from "@nestjs/testing"
import { AppController } from "./app.controller"
import { AppService } from "./app.service"

type DependencyStatus = "up" | "down"

describe("AppController", () => {
  let module: TestingModule
  let controller: jest.Mocked<Pick<AppController, "healthCheck">>
  let appService: jest.Mocked<Pick<AppService, "check">>

  const reply = {
    status: jest.fn(),
  }

  beforeEach(async () => {
    jest.clearAllMocks()

    appService = {
      check: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: AppService, useValue: appService }],
    }).compile()

    controller = module.get(AppController)
  })

  describe("healthCheck", () => {
    it("should answer 503 when a dependency is down", async () => {
      const output = {
        health: false,
        database: "down" as DependencyStatus,
        redis: "up" as DependencyStatus,
      }

      appService.check.mockResolvedValueOnce(output)

      const response = await controller.healthCheck(reply)

      expect(appService.check).toHaveBeenCalledTimes(1)
      expect(reply.status).toHaveBeenCalledWith(503)
      expect(reply.status).toHaveBeenCalledTimes(1)
      expect(response).toEqual(output)
    })

    it("should answer 200 when everything is up", async () => {
      const output = {
        health: true,
        database: "up" as DependencyStatus,
        redis: "up" as DependencyStatus,
      }

      appService.check.mockResolvedValueOnce(output)

      const response = await controller.healthCheck(reply)

      expect(appService.check).toHaveBeenCalledTimes(1)
      expect(response).toEqual(output)
      expect(reply.status).not.toHaveBeenCalled()
    })
  })
})
