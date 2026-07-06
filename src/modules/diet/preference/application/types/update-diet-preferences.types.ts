import type { DietGoal } from "src/modules/diet/domain/enums/diet-goal.enum";
import type { GenerationType } from "src/modules/diet/domain/enums/generation-type.enum";

export type UpdateDietPreferenceInput = {
  goal?: DietGoal;
  generationType?: GenerationType;
};

export type UpdateDietPreferenceOutput = {
  dietPreferences: {
    id: string;
    goal: DietGoal;
    generationType: GenerationType;
    updatedAt: Date;
  };
};
