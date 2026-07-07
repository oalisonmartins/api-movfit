import { Injectable } from "@nestjs/common";
import { ClsService } from "nestjs-cls";

@Injectable()
export class RequestContextService {
  constructor(private readonly cls: ClsService) {}

  setUserId(userId: string) {
    this.cls.set("userId", userId);
  }

  setTimezone(timezone: string) {
    this.cls.set("timezone", timezone);
  }

  getTimezone(): string {
    return this.cls.get("timezone");
  }

  getUserId(): string {
    return this.cls.get("userId");
  }
}
