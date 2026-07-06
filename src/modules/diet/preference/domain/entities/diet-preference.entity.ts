import type { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum";
import type { GenerationType } from "src/modules/diet/domain/enums/generation-type.enum";

export class DietPreference {
  readonly id: string;
  readonly userId: string;
  readonly goal: DietGoal;
  readonly generationType: GenerationType;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
