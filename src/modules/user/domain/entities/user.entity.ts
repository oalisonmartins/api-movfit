export class User {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly passwordHash: string;
  readonly hasCompletedOnboarding: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
