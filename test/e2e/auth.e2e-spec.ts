import { execSync } from "node:child_process"
import { ValidationPipe } from "@nestjs/common"
import { FastifyAdapter, NestFastifyApplication } from "@nestjs/platform-fastify"
import { Test, TestingModule } from "@nestjs/testing"
import { AppModule } from "src/app.module"
import { IpThrottlerGuard } from "src/http/guards/ip-throttler.guard"
import { AppThrottlerGuard } from "src/http/guards/throttler.guard"
import { SignupInput } from "src/modules/auth/application/types/signup.type"
import request from "supertest"
import { PrismaService } from "../../src/infra/database/prisma/prisma.service"

describe("AuthModule (e2e)", () => {
  let app: NestFastifyApplication
  let db: PrismaService

  beforeAll(async () => {
    execSync("pnpm prisma migrate deploy", { env: process.env })

    const module: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(IpThrottlerGuard)
      .useValue({ canActivate: jest.fn().mockResolvedValue(true) })
      .overrideProvider(AppThrottlerGuard)
      .useValue({ canActivate: jest.fn().mockResolvedValue(true) })
      .compile()

    app = module.createNestApplication<NestFastifyApplication>(new FastifyAdapter())

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    )

    db = app.get(PrismaService)

    await app.init()
    await app.getHttpAdapter().getInstance().ready()
  })

  afterAll(async () => {
    await app.close()
  })

  beforeEach(async () => {
    await db.user.deleteMany()
  })

  describe("POST /auth/signup", () => {
    it("Should throw 'password is not strong enough' when leak password is received.", async () => {
      const input: SignupInput = {
        name: "Alison",
        email: "alison@dev.teste",
        password: "123456",
      }

      const response = await request(app.getHttpServer()).post("/auth/signup").send(input)

      expect(response.statusCode).toEqual(400)
      expect(response.body.message).toContain("password is not strong enough")
    })

    it("Should throw 'email must be an email' when a invalid email is received.", async () => {
      const input: SignupInput = {
        name: "Alison",
        email: "alison@devteste",
        password: "12345678aA@",
      }

      const response = await request(app.getHttpServer()).post("/auth/signup").send(input)

      expect(response.statusCode).toEqual(400)
      expect(response.body.message).toContain("email must be an email")
    })

    it("Should throw 'Este e-mail já está em uso' when a existing email is receveid.", async () => {
      const input: SignupInput = {
        name: "Alison",
        email: "alison@dev.teste",
        password: "12345678aA@",
      }

      await request(app.getHttpServer()).post("/auth/signup").send(input).expect(201)

      const response = await request(app.getHttpServer()).post("/auth/signup").send(input)

      expect(response.statusCode).toEqual(409)
      expect(response.body.message).toEqual("Este e-mail já está em uso.")
      expect(response.body.code).toEqual("EMAIL_ALREADY_IN_USE")
    })

    it("should create a user successfully", async () => {
      const input: SignupInput = {
        name: "Alison",
        email: "alison@dev.teste",
        password: "12345678aA@",
      }

      const response = await request(app.getHttpServer()).post("/auth/signup").send(input)

      expect(response.statusCode).toEqual(201)
      expect(response.body).toEqual({
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
      })
    })
  })
})
