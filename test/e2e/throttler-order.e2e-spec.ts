import {
  type CanActivate,
  Controller,
  type ExecutionContext,
  Get,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common"
import { APP_FILTER, APP_GUARD } from "@nestjs/core"
import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify"
import { Test } from "@nestjs/testing"
import { ThrottlerModule } from "@nestjs/throttler"
import { AppModule } from "src/app.module"
import { JwtAuthGuard } from "src/http/guards/jwt-auth.guard"
import { OnboardingGuard } from "src/http/guards/onboarding.guard"

@Injectable()
class FakeAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest()
    const match = /^Bearer valid-(.+)$/.exec(request.headers.authorization ?? "")

    if (!match) {
      throw new UnauthorizedException()
    }

    request.user = { id: match[1] }

    return true
  }
}

@Controller("ping")
class PingController {
  @Get()
  ping() {
    return { ok: true }
  }
}

type GuardProvider = { provide: unknown; useClass: unknown }

const appProviders = (token: unknown): GuardProvider[] =>
  (Reflect.getMetadata("providers", AppModule) as GuardProvider[]).filter(
    provider => typeof provider === "object" && provider.provide === token,
  )

describe("global throttling order", () => {
  let app: NestFastifyApplication

  beforeEach(async () => {
    const guards = appProviders(APP_GUARD)
      .filter(guard => guard.useClass !== OnboardingGuard)
      .map(guard => ({ ...guard, useClass: guard.useClass === JwtAuthGuard ? FakeAuthGuard : guard.useClass }))
    const moduleRef = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot([
          { ttl: 60000, limit: 3 },
          { name: "ip", ttl: 60000, limit: 5 },
        ]),
      ],
      controllers: [PingController],
      providers: [...guards, ...appProviders(APP_FILTER)] as never,
    }).compile()

    app = moduleRef.createNestApplication<NestFastifyApplication>(new FastifyAdapter())
    await app.init()
    await app.getHttpAdapter().getInstance().ready()
  })

  afterEach(() => app.close())

  const get = (token: string) => app.inject({ method: "GET", url: "/ping", headers: { authorization: token } })

  it("rate limits repeated requests with an invalid token by ip", async () => {
    const statuses: number[] = []

    for (let call = 0; call < 7; call++) {
      statuses.push((await get("Bearer invalid")).statusCode)
    }

    expect(statuses).toEqual([401, 401, 401, 401, 401, 429, 429])
  })

  it("keeps the per-user limit for valid tokens", async () => {
    const statuses: number[] = []

    for (let call = 0; call < 4; call++) {
      statuses.push((await get("Bearer valid-user-1")).statusCode)
    }

    expect(statuses).toEqual([200, 200, 200, 429])
    expect((await get("Bearer valid-user-2")).statusCode).toBe(200)
  })
})
