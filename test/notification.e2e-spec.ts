import { type ClientRequest, request as httpRequest, type IncomingMessage } from "node:http"
import type { AddressInfo } from "node:net"
import type { NestFastifyApplication } from "@nestjs/platform-fastify"
import { FastifyAdapter } from "@nestjs/platform-fastify"
import { Test, type TestingModule } from "@nestjs/testing"
import { NotificationService } from "src/modules/notification/application/services/notification.service"
import { NotificationController } from "src/modules/notification/http/notification.controller"
import { RequestContextService } from "src/shared/context/request-context.service"

type SseConnection = {
  request: ClientRequest
  response: IncomingMessage
}

const connectionCount = 200

function openSseConnection(url: string): Promise<SseConnection> {
  return new Promise((resolve, reject) => {
    const request = httpRequest(url)
    request.once("error", reject)
    request.once("response", response => {
      if (response.statusCode !== 200) {
        reject(new Error(`Expected HTTP 200, received ${response.statusCode}`))
        return
      }

      resolve({ request, response })
    })
    request.end()
  })
}

function waitForData(response: IncomingMessage): Promise<void> {
  return new Promise((resolve, reject) => {
    response.setEncoding("utf8")
    response.once("data", () => resolve())
    response.once("error", reject)
  })
}

function waitForEvent(response: IncomingMessage, eventText: string): Promise<void> {
  return new Promise((resolve, reject) => {
    let body = ""

    response.setEncoding("utf8")
    response.on("data", chunk => {
      body += chunk

      if (body.includes(eventText)) resolve()
    })
    response.once("error", reject)
  })
}

describe("Notification SSE TCP performance", () => {
  let app: NestFastifyApplication
  let notificationService: NotificationService
  let baseUrl: string
  let connections: SseConnection[]

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotificationController],
      providers: [
        NotificationService,
        {
          provide: RequestContextService,
          useValue: {
            getUserId: () => "user-1",
          },
        },
      ],
    }).compile()

    app = module.createNestApplication<NestFastifyApplication>(new FastifyAdapter())
    await app.init()
    await app.listen(0, "127.0.0.1")

    const address = app.getHttpServer().address() as AddressInfo
    baseUrl = `http://127.0.0.1:${address.port}`
    notificationService = module.get(NotificationService)
  })

  afterEach(() => {
    connections.forEach(connection => {
      connection.response.destroy()
      connection.request.destroy()
    })
    connections = []
  })

  afterAll(async () => {
    await app.close()
  })

  beforeEach(() => {
    connections = []
  })

  it("delivers one notification over 200 real TCP SSE connections", async () => {
    connections = await Promise.all(
      Array.from({ length: connectionCount }, () => openSseConnection(`${baseUrl}/notification/stream`)),
    )

    await Promise.all(connections.map(connection => waitForData(connection.response)))

    const eventPromises = connections.map(connection => waitForEvent(connection.response, "200 TCP connections"))
    const start = performance.now()

    expect(
      notificationService.notify("user-1", {
        type: "tcp-performance-notification",
        data: { message: "200 TCP connections" },
      }),
    ).toBe(true)

    await expect(Promise.all(eventPromises)).resolves.toHaveLength(connectionCount)

    const elapsedMilliseconds = performance.now() - start
    expect(elapsedMilliseconds).toBeLessThan(5000)
  }, 30000)
})
