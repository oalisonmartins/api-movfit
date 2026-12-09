import { NestFactory } from "@nestjs/core"

jest.mock("./app.module", () => ({ AppModule: class {} }))
jest.mock("@fastify/helmet", () => ({ __esModule: true, default: jest.fn() }))
jest.mock("@nestjs/core", () => ({ NestFactory: { create: jest.fn() } }))

describe("bootstrap", () => {
  it("logs JSON with the request id and listens for shutdown signals", async () => {
    const app = {
      enableVersioning: jest.fn(),
      useGlobalPipes: jest.fn(),
      enableShutdownHooks: jest.fn(),
      register: jest.fn(),
      listen: jest.fn(),
    }
    jest.mocked(NestFactory.create).mockResolvedValue(app as never)
    process.env.NODE_ENV = "production"

    jest.isolateModules(() => {
      require("./main")
    })
    await new Promise(resolve => setImmediate(resolve))

    expect(app.enableShutdownHooks).toHaveBeenCalled()
    // isolateModules loads its own copy of the class, so compare by name.
    expect(jest.mocked(NestFactory.create).mock.calls[0][2]?.logger).toHaveProperty(
      "constructor.name",
      "RequestIdLogger",
    )
  })
})
