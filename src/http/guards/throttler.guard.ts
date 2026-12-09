import { ExecutionContext, Injectable } from "@nestjs/common"
import { ThrottlerGuard, type ThrottlerRequest } from "@nestjs/throttler"
import { THROTTLER_LIMIT } from "@nestjs/throttler/dist/throttler.constants"
import { RateLimitExceededError } from "src/application/errors/rate-limit-exceeded.error"
import type { AuthUser } from "src/modules/auth/types/auth-user.type"
import { IP_THROTTLER_NAME } from "./ip-throttler.guard"

const DEFAULT_THROTTLER_NAME = "default"

@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  protected override async handleRequest(requestProps: ThrottlerRequest): Promise<boolean> {
    const { context, throttler } = requestProps
    const name = throttler.name ?? DEFAULT_THROTTLER_NAME

    if (name === IP_THROTTLER_NAME) {
      return true
    }

    if (name !== DEFAULT_THROTTLER_NAME && !this.isDeclaredOnRoute(context, name)) {
      return true
    }

    return super.handleRequest(requestProps)
  }

  protected override async getTracker(request: { user?: AuthUser; ip: string }): Promise<string> {
    return request.user?.id ? `user:${request.user.id}` : `ip:${request.ip}`
  }

  protected override async throwThrottlingException(): Promise<void> {
    throw new RateLimitExceededError()
  }

  private isDeclaredOnRoute(context: ExecutionContext, name: string): boolean {
    const limit = this.reflector.getAllAndOverride<unknown>(`${THROTTLER_LIMIT}${name}`, [
      context.getHandler(),
      context.getClass(),
    ])

    return limit !== undefined
  }
}
