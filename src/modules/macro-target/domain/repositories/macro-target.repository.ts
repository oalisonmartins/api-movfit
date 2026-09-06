import type { MacroTarget } from "generated/prisma/client"
import { CreateMacroTargetInput } from "./types/create-macro-target.type"
import { FindOneMacroTargetInput } from "./types/find-one-macro-target.type"

export abstract class MacroTargetRepository {
  abstract findOne(input: FindOneMacroTargetInput): Promise<MacroTarget | null>
  abstract create(input: CreateMacroTargetInput): Promise<MacroTarget>
}
