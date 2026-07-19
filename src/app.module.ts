import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { APP_FILTER, APP_GUARD } from "@nestjs/core"
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler/dist"
import { RedisModule } from "@nestjs-modules/ioredis"
import { ClsModule } from "nestjs-cls"
import { HttpExceptionFilter } from "src/common/filters/http-exception.filter"
import { AuthModule } from "src/modules/auth/auth.module"
import { DietModule } from "src/modules/diet/diet.module"
import { FoodModule } from "src/modules/food/food.module"
import { HydrationModule } from "src/modules/hydration/hydration.module"
import { NutritionModule } from "src/modules/nutrition/nutrition.module"
import { OnboardingModule } from "src/modules/onboarding/onboarding.module"
import { WorkoutModule } from "src/modules/workout/workout.module"

import { AppController } from "./app.controller"
import { AppService } from "./app.service"
import { JwtAuthGuard } from "./common/guards/jwt-auth.guard"
import { OnboardingGuard } from "./common/guards/onboarding.guard"
import { RequestContextService } from "./common/services/request-context.service"
import { DietPreferenceModule } from "./modules/diet/diet-preference/diet-preference.module"
import { HydrationEntryModule } from "./modules/hydration/hydration-entry/hydration-entry.module"
import { HydrationLogModule } from "./modules/hydration/hydration-log/hydration-log.module"
import { NutritionEntryModule } from "./modules/nutrition/nutrition-entry/nutrition-entry.module"
import { NutritionLogModule } from "./modules/nutrition/nutrition-log/nutrition-log.module"
import { ProfileModule } from "./modules/profile/profile.module"
import { UserModule } from "./modules/user/user.module"
import { WorkoutPlanModule } from "./modules/workout/workout-plan/workout-plan.module"
import { WorkoutPreferenceModule } from "./modules/workout/workout-preference/workout-preference.module"

@Module({
  controllers: [AppController],
  imports: [
    ClsModule.forRoot({
      global: true,
      middleware: { mount: true },
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 99999,
      },
      // {
      //   name: 'auth',
      //   ttl: 60000,
      //   limit: 5,
      //   blockDuration: 30000,
      // },
      // {
      //   name: 'heavy',
      //   ttl: 60000,
      //   limit: 5,
      //   blockDuration: 15000,
      // },
      // {
      //   name: 'reports',
      //   ttl: 60000,
      //   limit: 10,
      //   blockDuration: 10000,
      // },
    ]),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV ? `.env.${process.env.NODE_ENV}` : ".env",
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
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
