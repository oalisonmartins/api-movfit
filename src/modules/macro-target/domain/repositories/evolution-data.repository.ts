import type { EvolutionData, FindEvolutionDataInput } from "./types/evolution-data.type"

export abstract class EvolutionDataRepository {
  abstract findEvolutionData(input: FindEvolutionDataInput): Promise<EvolutionData>
}
