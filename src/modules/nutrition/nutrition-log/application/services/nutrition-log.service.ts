import { Injectable } from "@nestjs/common"
import { getTodayInTimezone } from "src/shared/utils/get-today-in-timezone.util"
import { toCalendarDay } from "src/shared/utils/to-calendar-day.util"

import { NutritionLogRepository } from "../../domain/repositories/nutrition-log.repository"

@Injectable()
export class NutritionLogService {
  constructor(private readonly nutritionLogRepository: NutritionLogRepository) {}

  async findOrCreateToday(userId: string, timezone: string) {
    const today = getTodayInTimezone(timezone)

    const existentNutritionLog = await this.nutritionLogRepository.findOne(userId, today)

    if (existentNutritionLog) {
      return existentNutritionLog
    }

    const nutritionLog = await this.nutritionLogRepository.create(userId, today)

    return nutritionLog
  }

  async findOrCreate(userId: string, date: Date) {
    const day = toCalendarDay(date)

    const existentNutritionLog = await this.nutritionLogRepository.findOne(userId, day)

    if (existentNutritionLog) {
      return existentNutritionLog
    }

    const nutritionLog = await this.nutritionLogRepository.create(userId, day)

    return nutritionLog
  }
}
