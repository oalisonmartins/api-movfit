import { randomUUID } from "node:crypto"
import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { APP_FILTER, APP_GUARD } from "@nestjs/core"
import { ScheduleModule } from "@nestjs/schedule"
import { ThrottlerModule } from "@nestjs/throttler"
import { RedisModule } from "@nestjs-modules/ioredis"
import { ClsModule } from "nestjs-cls"
import { HttpExceptionFilter } from "src/http/filters/http-exception.filter"
import { DatabaseModule } from "src/infra/database/database.module"
import { AuthModule } from "src/modules/auth/auth.module"
import { BodyMeasurementModule } from "src/modules/body-measurement/body-measurement.module"
import { DietModule } from "src/modules/diet/diet.module"
import { FoodModule } from "src/modules/food/food.module"
import { HydrationModule } from "src/modules/hydration/hydration.module"
import { NutritionModule } from "src/modules/nutrition/nutrition.module"
import { OnboardingModule } from "src/modules/onboarding/onboarding.module"
import { WeightLogModule } from "src/modules/weight-log/weight-log.module"
import { WorkoutModule } from "src/modules/workout/workout.module"
import { AppController } from "./app.controller"
import { AppService } from "./app.service"
import { IpThrottlerGuard } from "./http/guards/ip-throttler.guard"
import { JwtAuthGuard } from "./http/guards/jwt-auth.guard"
import { OnboardingGuard } from "./http/guards/onboarding.guard"
import { AppThrottlerGuard } from "./http/guards/throttler.guard"
import { validateEnv } from "./infra/config/validate-env"
import { DietPreferenceModule } from "./modules/diet/diet-preference/diet-preference.module"
import { HealthProfileModule } from "./modules/health-profile/health-profile.module"
import { HydrationEntryModule } from "./modules/hydration/hydration-entry/hydration-entry.module"
import { HydrationLogModule } from "./modules/hydration/hydration-log/hydration-log.module"
import { MacroTargetCalibrationModule } from "./modules/macro-target/macro-target-calibration/macro-target-calibration.module"
import { MailModule } from "./modules/mail/mail.module"
import { NutritionEntryModule } from "./modules/nutrition/nutrition-entry/nutrition-entry.module"
import { NutritionLogModule } from "./modules/nutrition/nutrition-log/nutrition-log.module"
import { ProfileModule } from "./modules/profile/profile.module"
import { StepCountModule } from "./modules/step-count/step-count.module"
import { UploadModule } from "./modules/upload/upload.module"
import { UserModule } from "./modules/user/user.module"
import { WeatherModule } from "./modules/weather/weather.module"
import { WorkoutPlanModule } from "./modules/workout/workout-plan/workout-plan.module"
import { WorkoutPreferenceModule } from "./modules/workout/workout-preference/workout-preference.module"
import { WorkoutSessionModule } from "./modules/workout/workout-session/workout-session.module"
import { WorkoutSetTypeModule } from "./modules/workout/workout-set-type/workout-set-type.module"
import { RequestContextService } from "./shared/context/request-context.service"

@Module({
  controllers: [AppController],
  imports: [
    ScheduleModule.forRoot(),
    ClsModule.forRoot({
      global: true,
      // Always generated here: a client supplied id would let callers forge log fields.
      middleware: { mount: true, generateId: true, idGenerator: () => randomUUID() },
    }),
    DatabaseModule,
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120,
      },
      {
        name: "ip",
        ttl: 60000,
        limit: 300,
      },
      {
        name: "auth",
        ttl: 60000,
        limit: 5,
        blockDuration: 30000,
      },
      {
        name: "heavy",
        ttl: 60000,
        limit: 5,
        blockDuration: 15000,
      },
    ]),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV ?? "development"}`,
      validate: validateEnv,
    }),
    RedisModule.forRoot({
      type: "single",
      url: process.env.REDIS_URL,
    }),
    UserModule,
    AuthModule,
    ProfileModule,
    HealthProfileModule,
    StepCountModule,
    WeatherModule,
    MacroTargetCalibrationModule,
    DietModule,
    DietPreferenceModule,
    FoodModule,
    WorkoutModule,
    WorkoutPlanModule,
    WorkoutPreferenceModule,
    WorkoutSetTypeModule,
    NutritionModule,
    NutritionLogModule,
    NutritionEntryModule,
    HydrationModule,
    HydrationLogModule,
    HydrationEntryModule,
    OnboardingModule,
    WeightLogModule,
    BodyMeasurementModule,
    MailModule,
    UploadModule,
    WorkoutSessionModule,
  ],
  providers: [
    AppService,
    RequestContextService,
    {
      provide: APP_GUARD,
      useClass: IpThrottlerGuard,
    },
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
      useClass: AppThrottlerGuard,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
