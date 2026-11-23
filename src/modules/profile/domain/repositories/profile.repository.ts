import { Profile } from "../entities/profile.entity"
import { CreateProfileInput } from "./types/create-profile.type"
import { UpdateProfileInput } from "./types/update-profile.type"
import { UpdateProfileLocationInput } from "./types/update-profile-location.type"

export abstract class ProfileRepository {
  abstract findOne(userId: string): Promise<Profile | null>
  abstract create(userId: string, input: CreateProfileInput): Promise<Profile>
  abstract update(userId: string, input: UpdateProfileInput): Promise<Profile>
  abstract updateLocation(input: UpdateProfileLocationInput): Promise<void>
  /** Perfis com localização enviada desde `since` (app aberto recentemente). */
  abstract findManyWithRecentLocation(since: Date): Promise<Profile[]>
}
