import { ConsoleLogger } from "@nestjs/common"
import { ClsServiceManager } from "nestjs-cls"

export class RequestIdLogger extends ConsoleLogger {
  constructor() {
    super({ json: true })
  }

  protected getJsonLogObject(message: unknown, options: Parameters<ConsoleLogger["getJsonLogObject"]>[1]) {
    const cls = ClsServiceManager.getClsService()
    const requestId = cls.isActive() ? cls.getId() : undefined

    return {
      ...super.getJsonLogObject(message, options),
      ...(requestId && { requestId }),
    }
  }
}
