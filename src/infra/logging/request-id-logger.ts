import { ConsoleLogger } from "@nestjs/common"
import { ClsServiceManager } from "nestjs-cls"

// One JSON object per line; the request id comes from nestjs-cls and the message is whatever the caller logs.
export class RequestIdLogger extends ConsoleLogger {
  constructor() {
    super({ json: true })
  }

  protected getJsonLogObject(message: unknown, options: Parameters<ConsoleLogger["getJsonLogObject"]>[1]) {
    const cls = ClsServiceManager.getClsService()
    const requestId = cls.isActive() ? cls.getId() : undefined

    return { ...super.getJsonLogObject(message, options), ...(requestId && { requestId }) }
  }
}
