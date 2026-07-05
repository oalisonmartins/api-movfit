import { DietGoal } from "../../../diet/domain/enums/diet-goal.enum";
import { GenerationType } from "../../../diet/domain/enums/generation-type.enum";

export type SetDietPreferencesInput = {
  goal: DietGoal;
  generationType: GenerationType;
};

export type SetDietPreferencesOutput = {
  dietPreferences: {
    id: string;
    dietGoal: DietGoal;
    generationType: GenerationType;
  };
};
