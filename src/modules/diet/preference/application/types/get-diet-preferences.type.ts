import type { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum";
import type { GenerationType } from "src/modules/diet/domain/enums/generation-type.enum";

export type GetDietPreferenceOutput = {
  dietPreferences: {
    id: string;
    goal: DietGoal;
    generationType: GenerationType;
    createdAt: Date;
    updatedAt: Date;
  };
};
