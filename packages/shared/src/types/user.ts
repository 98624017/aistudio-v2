/** User role */
export type UserRole = 'USER' | 'ADMIN';

/** User profile */
export interface User {
  readonly id: string;
  readonly auth0Id: string;
  readonly email: string;
  readonly name?: string;
  readonly avatarUrl?: string;
  readonly credits: number;
  readonly role: UserRole;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** Create/update user input */
export interface UpsertUserInput {
  readonly auth0Id: string;
  readonly email: string;
  readonly name?: string;
  readonly avatarUrl?: string;
}
