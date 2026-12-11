import {
  type CanActivate,
  Controller,
  type ExecutionContext,
  Get,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common"
import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify"
import { Test } from "@nestjs/testing"
import { getOptionsToken } from "@nestjs/throttler"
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
  handle() {
    return { ok: true }
  }
}

describe("global throttling order", () => {
  let app: NestFastifyApplication

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [PingController],
    })
      .overrideProvider(getOptionsToken())
      .useValue([
        { ttl: 60000, limit: 3 },
        { name: "ip", ttl: 60000, limit: 5 },
      ])
      .overrideProvider(JwtAuthGuard)
      .useClass(FakeAuthGuard)
      .overrideProvider(OnboardingGuard)
      .useValue({ canActivate: jest.fn().mockReturnValue(true) })
      .compile()

    app = module.createNestApplication<NestFastifyApplication>(new FastifyAdapter())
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
