import type {
  FindFoodsPendingEnrichmentInput,
  FoodPendingEnrichment,
  SaveFoodEnrichmentInput,
} from "./types/food-enrichment.type"

export abstract class FoodEnrichmentRepository {
  abstract findPending(input: FindFoodsPendingEnrichmentInput): Promise<FoodPendingEnrichment[]>
  abstract saveMany(input: SaveFoodEnrichmentInput[]): Promise<void>
}
