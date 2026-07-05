import type { Profile } from "generated/prisma/client";
import type { UpdateProfileInput } from "src/modules/profile/application/types/update-profile.type";

import type { SetPersonalInfosInput } from "../../../onboarding/application/types/set-personal-infos.type";

export abstract class ProfileRepository {
  abstract findOne(userId: string): Promise<Profile | null>;
  abstract create(userId: string, input: SetPersonalInfosInput): Promise<Profile>;
  abstract update(userId: string, data: UpdateProfileInput): Promise<Profile>;
}
