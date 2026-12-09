import type { MacroTarget } from "../entities/macro-target.entity"
import { FindOneMacroTargetInput } from "./types/find-one-macro-target.type"
import { UpsertMacroTargetInput } from "./types/upsert-macro-target.type"

export abstract class MacroTargetRepository {
  abstract findOne(input: FindOneMacroTargetInput): Promise<MacroTarget | null>
  abstract upsert(input: UpsertMacroTargetInput): Promise<MacroTarget>
}
