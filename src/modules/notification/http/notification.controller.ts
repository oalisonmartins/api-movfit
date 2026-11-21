import { Controller, type MessageEvent, Sse } from "@nestjs/common"
import { ApiOkResponse, ApiOperation, ApiProduces } from "@nestjs/swagger"
import { interval, map, merge, type Observable, startWith } from "rxjs"
import { RequestContextService } from "src/shared/context/request-context.service"
import { NotificationService } from "../application/services/notification.service"

const HEARTBEAT_INTERVAL_IN_MS = 25000

@Controller("notification")
export class NotificationController {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly requestContext: RequestContextService,
  ) {}

  @ApiOperation({
    summary: "Abre o stream (SSE) de notificações do usuário",
    description:
      "Eventos: connected (ao abrir), heartbeat (a cada 25 s, para manter a conexão viva) e weight-log-notification ({ message }).",
  })
  @ApiProduces("text/event-stream")
  @ApiOkResponse({ description: "Stream text/event-stream" })
  @Sse("stream")
  stream(): Observable<MessageEvent> {
    const notifications = this.notificationService.connect(this.requestContext.getUserId())
    const heartbeats = interval(HEARTBEAT_INTERVAL_IN_MS).pipe(map(() => ({ type: "heartbeat", data: {} })))

    return merge(notifications, heartbeats).pipe(startWith({ type: "connected", data: {} }))
  }
}
