import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromMilliliters } from "src/shared/utils/from-milliliters.util"
import type { HydrationLog } from "../../domain/entities/hydration-log.entity"

export type HydrationGoalBreakdownHttpOutput = ReturnType<typeof HydrationGoalBreakdownPresenter.toHttp>

export class HydrationGoalBreakdownPresenter {
  static toHttp(hydrationLog: HydrationLog, unitSystem: UnitSystem) {
    if (hydrationLog.baseGoalInMl === null) return null

    return {
      base: fromMilliliters(hydrationLog.baseGoalInMl, unitSystem),
      training: fromMilliliters(hydrationLog.trainingAdjustmentInMl, unitSystem),
      pregnancyOrLactation: fromMilliliters(hydrationLog.reproductiveAdjustmentInMl, unitSystem),
      climate:
        hydrationLog.climateAdjustmentInMl === null
          ? null
          : fromMilliliters(hydrationLog.climateAdjustmentInMl, unitSystem),
      maxApparentTemperatureInCelsius: hydrationLog.maxApparentTemperatureInCelsius,
    }
  }
}
