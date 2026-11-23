import type { EvolutionData, FindEvolutionDataInput } from "./types/evolution-data.type"

/** Pesagens e totais diários de alimentação de um período (dias de calendário, limites inclusivos). */
export abstract class EvolutionDataRepository {
  abstract findEvolutionData(input: FindEvolutionDataInput): Promise<EvolutionData>
}
