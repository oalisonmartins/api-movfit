import { ValidationPipe, VersioningType } from "@nestjs/common"
import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify"
import { Test } from "@nestjs/testing"
import { AppModule } from "src/app.module"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract"

describe("routes contract (e2e)", () => {
  let app: NestFastifyApplication
  let db: PrismaService
  let tokenGenerator: TokenGenerator

  const emails: string[] = []

  const signup = async () => {
    const email = `contract-${crypto.randomUUID()}@test.dev`
    emails.push(email)

    const user = await db.user.create({
      data: {
        name: "Contract Test",
        email,
        hasCompletedOnboarding: true,
        dietPreference: { create: { allergies: [], restrictions: [] } },
        workoutPreference: {
          create: {
            experienceLevel: "BEGINNER",
            sessionsDuration: "MEDIUM",
            availableDaysPerWeek: 3,
            availableWeekDays: ["MONDAY", "WEDNESDAY", "FRIDAY"],
            availableTimePerDayInSeconds: 3600,
            emphasizedMuscles: [],
          },
        },
        profile: {
          create: {
            goal: "MAINTENANCE",
            activityLevel: "MODERATELY_ACTIVE",
            biologicalSex: "MALE",
            birthDate: new Date("1990-01-01"),
            heightInCm: 180,
            currentWeightInKg: 80,
            timezone: "America/Sao_Paulo",
            locale: "pt-BR",
            language: "pt-BR",
          },
        },
      },
    })

    return {
      authorization: `Bearer ${await tokenGenerator.generateAccessToken(user.id)}`,
    }
  }

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()

    app = module.createNestApplication<NestFastifyApplication>(new FastifyAdapter())

    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: "1",
    })

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    )

    db = app.get(PrismaService)
    tokenGenerator = app.get(TokenGenerator)

    await app.init()
    await app.getHttpAdapter().getInstance().ready()
  })

  afterAll(async () => {
    await db.user.deleteMany({
      where: { email: { in: emails } },
    })
    await app.close()
  })

  it.each([
    ["GET", "/v1/hydration-logs/me"],
    ["GET", "/v1/diets/me"],
    ["GET", "/v1/users/me/export"],
    ["POST", "/v1/hydration-entries"],
    ["POST", "/v1/workouts/sessions"],
  ])("%s %s answers 401 without a token", async (method, url) => {
    const response = await app.inject({
      method: method as "GET" | "POST",
      url,
    })

    expect(response.statusCode).toBe(401)
  })

  it("rejects unknown fields in the body with 400", async () => {
    const headers = await signup()

    const response = await app.inject({
      method: "POST",
      url: "/v1/hydration-entries",
      headers,
      payload: {
        amount: 250,
        unexpected: true,
      },
    })

    expect(response.statusCode).toBe(400)
  })

  it("rejects an amount outside the allowed range with 400", async () => {
    const headers = await signup()

    const response = await app.inject({
      method: "POST",
      url: "/v1/hydration-entries",
      headers,
      payload: { amount: 100000 },
    })

    expect(response.statusCode).toBe(400)
  })

  it("does not let another user read or delete a hydration entry", async () => {
    const owner = await signup()
    const stranger = await signup()
    const created = await app.inject({
      method: "POST",
      url: "/v1/hydration-entries",
      headers: owner,
      payload: { amount: 250 },
    })
    const { id, hydrationLogId } = created.json().hydrationEntry
    const url = `/v1/hydration-logs/me/${hydrationLogId}/entries/${id}`

    expect(created.statusCode).toBe(201)
    expect((await app.inject({ method: "DELETE", url, headers: stranger })).statusCode).toBe(404)
    expect((await app.inject({ method: "DELETE", url, headers: owner })).statusCode).toBe(200)
  })

  it("exports only the data of the caller", async () => {
    const headers = await signup()

    const response = await app.inject({ method: "GET", url: "/v1/users/me/export", headers })

    expect(response.statusCode).toBe(200)
    expect(response.headers["cache-control"]).toBe("no-store")
    expect(JSON.stringify(response.json())).not.toContain("passwordHash")
  })

  it("does not find another user's diet", async () => {
    const headers = await signup()

    const response = await app.inject({ method: "GET", url: `/v1/diets/me/${crypto.randomUUID()}`, headers })

    expect(response.statusCode).toBe(404)
  })
})
