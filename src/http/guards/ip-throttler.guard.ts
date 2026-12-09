import { Injectable } from "@nestjs/common"
import { ThrottlerGuard, type ThrottlerRequest } from "@nestjs/throttler"
import { RateLimitExceededError } from "src/application/errors/rate-limit-exceeded.error"

export const IP_THROTTLER_NAME = "ip"

// Runs before authentication so requests with an invalid token are limited too.
@Injectable()
export class IpThrottlerGuard extends ThrottlerGuard {
  protected override async handleRequest(requestProps: ThrottlerRequest): Promise<boolean> {
    if (requestProps.throttler.name !== IP_THROTTLER_NAME) {
      return true
    }

    return super.handleRequest(requestProps)
  }

  protected override async getTracker(request: { ip: string }): Promise<string> {
    return `ip:${request.ip}`
  }

  protected override async throwThrottlingException(): Promise<void> {
    throw new RateLimitExceededError()
  }
}
