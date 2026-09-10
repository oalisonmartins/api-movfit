import { execSync } from "node:child_process"
import { ValidationPipe } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { APP_FILTER, APP_GUARD } from "@nestjs/core"
import { FastifyAdapter, NestFastifyApplication } from "@nestjs/platform-fastify"
import { ScheduleModule } from "@nestjs/schedule"
import { Test, TestingModule } from "@nestjs/testing"
import { RedisModule } from "@nestjs-modules/ioredis"
import * as dotenv from "dotenv"
import { ClsModule } from "nestjs-cls"
import { AppService } from "src/app.service"
import { JwtAuthGuard } from "src/http/guards/jwt-auth.guard"
import { OnboardingGuard } from "src/http/guards/onboarding.guard"
import { SignupInput } from "src/modules/auth/application/types/signup.type"
import { NotificationModule } from "src/modules/notification/notification.module"
import { WeightLogModule } from "src/modules/weight-log/weight-log.module"
import { RequestContextService } from "src/shared/context/request-context.service"
import request from "supertest"
import { HttpExceptionFilter } from "../src/http/filters/http-exception.filter"
import { PrismaService } from "../src/infra/database/prisma/prisma.service"
import { AuthModule } from "../src/modules/auth/auth.module"
import { DietModule } from "../src/modules/diet/diet.module"
import { DietPreferenceModule } from "../src/modules/diet/diet-preference/diet-preference.module"
import { FoodModule } from "../src/modules/food/food.module"
import { HydrationModule } from "../src/modules/hydration/hydration.module"
import { HydrationEntryModule } from "../src/modules/hydration/hydration-entry/hydration-entry.module"
import { HydrationLogModule } from "../src/modules/hydration/hydration-log/hydration-log.module"
import { NutritionModule } from "../src/modules/nutrition/nutrition.module"
import { NutritionEntryModule } from "../src/modules/nutrition/nutrition-entry/nutrition-entry.module"
import { NutritionLogModule } from "../src/modules/nutrition/nutrition-log/nutrition-log.module"
import { OnboardingModule } from "../src/modules/onboarding/onboarding.module"
import { ProfileModule } from "../src/modules/profile/profile.module"
import { UserModule } from "../src/modules/user/user.module"
import { WorkoutModule } from "../src/modules/workout/workout.module"
import { WorkoutPlanModule } from "../src/modules/workout/workout-plan/workout-plan.module"
import { WorkoutPreferenceModule } from "../src/modules/workout/workout-preference/workout-preference.module"

dotenv.config({ path: ".env.test" })

describe("AuthModule (e2e)", () => {
  let app: NestFastifyApplication
  let prismaService: PrismaService

  beforeAll(() => {
    execSync(
      'cross-env DATABASE_URL="postgresql://neondb_owner:npg_M0hn4HGuxTfC@ep-crimson-voice-acd9rdp5-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require" pnpm prisma migrate deploy',
    )
  })

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ScheduleModule.forRoot(),
        ClsModule.forRoot({
          global: true,
          middleware: { mount: true },
        }),
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: ".env.test",
        }),
        RedisModule.forRoot({
          type: "single",
          url: process.env.REDIS_URL,
        }),
        UserModule,
        AuthModule,
        ProfileModule,
        DietModule,
        DietPreferenceModule,
        FoodModule,
        WorkoutModule,
        WorkoutPlanModule,
        WorkoutPreferenceModule,
        NutritionModule,
        NutritionLogModule,
        NutritionEntryModule,
        HydrationModule,
        HydrationLogModule,
        HydrationEntryModule,
        OnboardingModule,
        NotificationModule,
        WeightLogModule,
      ],
      providers: [
        AppService,
        RequestContextService,
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
        {
          provide: APP_GUARD,
          useClass: OnboardingGuard,
        },
        {
          provide: APP_FILTER,
          useClass: HttpExceptionFilter,
        },
      ],
    }).compile()

    app = module.createNestApplication<NestFastifyApplication>(new FastifyAdapter())

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    )
    prismaService = app.get<PrismaService>(PrismaService)

    await app.init()
    await app.getHttpAdapter().getInstance().ready()
  })

  afterEach(async () => {
    await prismaService.user.deleteMany()
    await app.close()
  })

  describe("POST /auth/signup", () => {
    it("Should throw 'password is not strong enough' when leak password is received.", async () => {
      const signupUserRequestDto: SignupInput = {
        name: "Alison",
        email: "alison@dev.teste",
        password: "123456",
      }

      await request(app.getHttpServer())
        .post("/auth/signup")
        .send(signupUserRequestDto)
        .expect(res => {
          expect(res.statusCode).toEqual(400)
          expect(res.body.message).toContain("password is not strong enough")
        })
    })

    it("Should throw 'email must be an email' when a invalid email is received.", async () => {
      const signupUserRequestDto: SignupInput = {
        name: "Alison",
        email: "alison@devteste",
        password: "12345678aA@",
      }

      await request(app.getHttpServer())
        .post("/auth/signup")
        .send(signupUserRequestDto)
        .expect(res => {
          expect(res.statusCode).toEqual(400)
          expect(res.body.message).toContain("email must be an email")
        })
    })

    it("Should throw 'Este e-mail já está em uso' when a existing email is receveid.", async () => {
      const signupUserRequestDto: SignupInput = {
        name: "Alison",
        email: "alison@dev.teste",
        password: "12345678aA@",
      }

      await request(app.getHttpServer()).post("/auth/signup").send(signupUserRequestDto).expect(201)

      await request(app.getHttpServer())
        .post("/auth/signup")
        .send(signupUserRequestDto)
        .expect(res => {
          expect(res.statusCode).toEqual(409)
          expect(res.body.message).toEqual("Este e-mail já está em uso.")
          expect(res.body.code).toEqual("EMAIL_ALREADY_IN_USE")
        })
    })

    it("Should correctly create an user", async () => {
      const signupUserRequestDto: SignupInput = {
        name: "Alison",
        email: "alison@dev.teste",
        password: "12345678aA@",
      }

      const accessTokenMock = "access_token"
      const refreshTokenMock = "refresh_token"

      await request(app.getHttpServer())
        .post("/auth/signup")
        .send(signupUserRequestDto)
        .expect(res => {
          res.body.accessToken = accessTokenMock
          res.body.refreshToken = refreshTokenMock
        })
        .expect(201, {
          accessToken: accessTokenMock,
          refreshToken: refreshTokenMock,
        })
    })
  })
})
