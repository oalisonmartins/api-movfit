import { Controller, MessageEvent, Sse } from "@nestjs/common"
import { concat, Observable, of } from "rxjs"
import { RequestContextService } from "src/shared/context/request-context.service"
import { NotificationService } from "../application/services/notification.service"

@Controller("notification")
export class NotificationController {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly requestContext: RequestContextService,
  ) {}

  @Sse("stream")
  stream(): Observable<MessageEvent> {
    return concat(
      of({
        type: "notification",
        data: {},
      }),
      this.notificationService.connect(this.requestContext.getUserId()),
    )
  }
}
