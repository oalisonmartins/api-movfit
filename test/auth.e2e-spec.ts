import * as dotenv from 'dotenv'
import request from 'supertest'

import { ValidationPipe } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { Test, TestingModule } from "@nestjs/testing"
import { execSync } from 'node:child_process'
import { ClsModule } from 'nestjs-cls'
import { RedisModule } from '@nestjs-modules/ioredis'
import { AuthModule } from "../src/modules/auth/auth.module"
import { DietModule } from "../src/modules/diet/diet.module"
import { FoodModule } from "../src/modules/food/food.module"
import { HydrationModule } from "../src/modules/hydration/hydration.module"
import { NutritionModule } from "../src/modules/nutrition/nutrition.module"
import { OnboardingModule } from "../src/modules/onboarding/onboarding.module"
import { WorkoutModule } from "../src/modules/workout/workout.module"

import { DietPreferenceModule } from "../src/modules/diet/diet-preference/diet-preference.module"
import { HydrationEntryModule } from "../src/modules/hydration/hydration-entry/hydration-entry.module"
import { HydrationLogModule } from "../src/modules/hydration/hydration-log/hydration-log.module"
import { NutritionEntryModule } from "../src/modules/nutrition/nutrition-entry/nutrition-entry.module"
import { NutritionLogModule } from "../src/modules/nutrition/nutrition-log/nutrition-log.module"
import { ProfileModule } from "../src/modules/profile/profile.module"
import { UserModule } from "../src/modules/user/user.module"
import { WorkoutPlanModule } from "../src/modules/workout/workout-plan/workout-plan.module"
import { WorkoutPreferenceModule } from "../src/modules/workout/workout-preference/workout-preference.module"
import { PrismaService } from '../src/infra/database/prisma/prisma.service'
import { NestFastifyApplication, FastifyAdapter } from '@nestjs/platform-fastify'
import { SignupInput } from 'src/modules/auth/application/types/signup.types'
import { PasswordHasher } from 'src/modules/auth/domain/contracts/password-hasher.contract'

dotenv.config({ path: ".env.test"})

describe("AuthModule (e2e)", () => {
  let app: NestFastifyApplication
  let prismaService: PrismaService
  let passwordHasher: PasswordHasher

  beforeAll(() => {
    execSync("cross-env DATABASE_URL=\"postgresql://neondb_owner:npg_M0hn4HGuxTfC@ep-crimson-voice-acd9rdp5-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require\" pnpm dlx prisma migrate deploy")
  })

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ClsModule.forRoot({
          global: true,
          middleware: { mount: true },
        }),
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: ".env.test"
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
    passwordHasher = app.get<PasswordHasher>(PasswordHasher)

    await app.init()
    await app.getHttpAdapter().getInstance().ready()
  })

  afterEach(async () => {
    await prismaService.user.deleteMany()
    await app.close()
  })

  describe("/auth", () => {
    it("/auth/signup (POST) - Should correctly signup user", async () => {
      const signupUserRequestDto: SignupInput ={
        name: "Alison",
        email: "alison@dev.teste",
        password: "12345678aA@"
      }

      const passwordHashMock = "password_hash"

      jest.spyOn(prismaService.user, "create")
      jest.spyOn(passwordHasher, "hash").mockResolvedValue(passwordHashMock)

      const signupUserResponse = await request(app.getHttpServer())
      .post("/auth/signup")
      .send(signupUserRequestDto)
      .expect(201)

      expect(passwordHasher.hash).toHaveBeenCalledWith(signupUserRequestDto.password)

      expect(prismaService.user.create).toHaveBeenCalledWith({
        data: {
          name: signupUserRequestDto.name,
          email: signupUserRequestDto.email,
          passwordHash: passwordHashMock
        }
      })

      expect(signupUserResponse.body).toEqual({
        accessToken: signupUserResponse.body.accessToken,
        refreshToken: signupUserResponse.body.refreshToken
      })
    })
  })
})
