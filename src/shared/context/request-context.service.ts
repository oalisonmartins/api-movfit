import { Injectable } from "@nestjs/common"
import { ClsService } from "nestjs-cls"
import { RequestContextStorage } from "./request-context.type"

@Injectable()
export class RequestContextService {
  constructor(private readonly cls: ClsService<RequestContextStorage>) {}

  setUserId(userId: string) {
    this.cls.set("userId", userId)
  }

  setTimezone(timezone: string) {
    this.cls.set("timezone", timezone)
  }

  setLocale(locale: string) {
    this.cls.set("locale", locale)
  }

  setLanguage(language: string) {
    this.cls.set("language", language)
  }

  getLanguage(): string {
    return this.cls.get("language")
  }

  getLocale(): string {
    return this.cls.get("locale")
  }

  getTimezone(): string {
    return this.cls.get("timezone")
  }

  getUserId(): string {
    return this.cls.get("userId")
  }
}
