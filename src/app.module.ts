import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler/dist";
import { RedisModule } from "@nestjs-modules/ioredis";
import { HttpExceptionFilter } from "src/common/filters/http-exception.filter";
import { AuthModule } from "src/modules/auth/auth.module";
import { DietModule } from "src/modules/diet/diet.module";
import { FoodModule } from "src/modules/food/food.module";
import { HydrationModule } from "src/modules/hydration/hydration.module";
import { NutritionModule } from "src/modules/nutrition/nutrition.module";
import { OnboardingModule } from "src/modules/onboarding/onboarding.module";
import { WorkoutModule } from "src/modules/workout/workout.module";

import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { OnboardingGuard } from "./common/guards/onboarding.guard";
import { ProfileModule } from "./modules/profile/profile.module";
import { UserModule } from "./modules/user/user.module";

@Module({
  controllers: [AppController],
  imports: [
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
    }),
    RedisModule.forRoot({
      type: "single",
      url: process.env.REDIS_URL,
    }),
    UserModule,
    AuthModule,
    WorkoutModule,
    ProfileModule,
    DietModule,
    FoodModule,
    NutritionModule,
    HydrationModule,
    OnboardingModule,
  ],
  providers: [
    AppService,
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
