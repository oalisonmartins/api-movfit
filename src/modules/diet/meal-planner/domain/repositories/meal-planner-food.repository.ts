import type {
  FindPlannerFoodsInput,
  FindSuggestionCandidatesInput,
  PlannerFood,
  SuggestionCandidate,
} from "./types/planner-food.type"

export abstract class MealPlannerFoodRepository {
  abstract findManyByIds(input: FindPlannerFoodsInput): Promise<PlannerFood[]>
  abstract findSuggestionCandidates(input: FindSuggestionCandidatesInput): Promise<SuggestionCandidate[]>
}
