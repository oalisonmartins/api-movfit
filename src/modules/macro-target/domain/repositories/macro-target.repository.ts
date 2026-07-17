import type { MacroTarget } from "generated/prisma/client"

import type { CreateMacroTargetRequest } from "../types/create-macro-target.type"

export abstract class MacroTargetRepository {
  abstract findOne(userId: string): Promise<MacroTarget | null>
  abstract create(userId: string, data: CreateMacroTargetRequest): Promise<MacroTarget>
}
