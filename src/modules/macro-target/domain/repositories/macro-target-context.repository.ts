import type { FindMacroTargetContextInput, MacroTargetContext } from "./types/macro-target-context.type"

export abstract class MacroTargetContextRepository {
  abstract findContext(input: FindMacroTargetContextInput): Promise<MacroTargetContext>
}
