import { Injectable, Scope } from "@nestjs/common";
import { Diet, DietPreference, Profile, WorkoutPreference } from "generated/prisma/client";
import { AuthenticatedUser } from "src/modules/auth/types/authenticated-user.type";

@Injectable({ scope: Scope.REQUEST })
export class RequestContextService {
  private _user: AuthenticatedUser;
  private _profile: Profile;
  private _activeDiet: Diet;

  private _workoutPreference: WorkoutPreference;
  private _dietPreference: DietPreference;

  private userId: string;
  private timezone: string;

  set setUser(user: AuthenticatedUser) {
    this._user = user;
  }

  set setProfile(profile: Profile) {
    this._profile = profile;
  }

  set setActiveDiet(activeDiet: Diet) {
    this._activeDiet = activeDiet;
  }

  set setWorkoutPreference(workoutPreWorkoutPreference: WorkoutPreference) {
    this._workoutPreference = workoutPreWorkoutPreference;
  }

  set setDietPreference(dietPreference: DietPreference) {
    this._dietPreference = dietPreference;
  }

  setUserId(userId: string) {
    this.userId = userId;
  }

  setTimezone(timezone: string) {
    this.timezone = timezone;
  }

  getTimezone(): string {
    return this.timezone;
  }

  getUserId(): string {
    return this.userId;
  }

  get getUser(): AuthenticatedUser {
    return this._user;
  }

  get getProfile(): Profile {
    return this._profile;
  }

  get getWorkoutPreference(): WorkoutPreference {
    return this._workoutPreference;
  }

  get getDietPreference(): DietPreference {
    return this._dietPreference;
  }

  get getActiveDiet(): Diet {
    return this._activeDiet;
  }
}
