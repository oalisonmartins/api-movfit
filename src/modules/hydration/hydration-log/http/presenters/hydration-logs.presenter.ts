import { HydrationEntry } from "generated/prisma/client"
import { HydrationEntryPresenter } from "src/modules/hydration/hydration-entry/http/presenters/hydration-entry.presenter"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromMilliliters } from "src/shared/utils/from-milliliters.util"
import type { HydrationLog } from "../../domain/entities/hydration-log.entity"
import { HydrationGoalBreakdownPresenter } from "./hydration-goal-breakdown.presenter"

interface HydrationLogsHttpInput {
  hydrationLogs: HydrationLog[]
  hydrationEntries: Map<string, HydrationEntry[]>
  unitSystem: UnitSystem
}

export type HydrationLogsHistoryHttpOutput = ReturnType<typeof HydrationLogsPresenter.toHttp>

export class HydrationLogsPresenter {
  static toHttp(input: HydrationLogsHttpInput) {
    return input.hydrationLogs.map(hydrationLog => {
      const currentHydrationEntries = input.hydrationEntries.get(hydrationLog.id) ?? []

      return {
        id: hydrationLog.id,
        userId: hydrationLog.userId,
        date: hydrationLog.date,
        unitSystem: input.unitSystem,
        targetConsumption: fromMilliliters(hydrationLog.dailyGoalInMl, input.unitSystem),
        goalBreakdown: HydrationGoalBreakdownPresenter.toHttp(hydrationLog, input.unitSystem),
        totalConsumed: fromMilliliters(hydrationLog.totalConsumedInMl, input.unitSystem),
        hydrationEntries: currentHydrationEntries.map(hydrationEntry =>
          HydrationEntryPresenter.toHttp({ hydrationEntry, unitSystem: input.unitSystem }),
        ),
      }
    })
  }
}
