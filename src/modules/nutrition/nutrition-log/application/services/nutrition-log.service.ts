import { Injectable } from "@nestjs/common";

import { NutritionLogRepository } from "../../domain/repositories/nutrition-log.repository";

@Injectable()
export class NutritionLogService {
  constructor(
    private readonly nutritionLogRepository: NutritionLogRepository
  ) {}

  async findOrCreateToday(userId: string) {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const existentNutritionLog = await this.nutritionLogRepository.findOne(
      userId,
      today
    );

    if (existentNutritionLog) {
      return existentNutritionLog;
    }

    const nutritionLog = await this.nutritionLogRepository.create(
      userId,
      today
    );

    return nutritionLog;
  }

  async findOrCreate(userId: string, date: Date) {
    const existentNutritionLog = await this.nutritionLogRepository.findOne(
      userId,
      date
    );

    if (existentNutritionLog) {
      return existentNutritionLog;
    }

    const nutritionLog = await this.nutritionLogRepository.create(userId, date);

    return nutritionLog;
  }
}
