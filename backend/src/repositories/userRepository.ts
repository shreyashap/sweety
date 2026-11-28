import { db } from '../config/db';
import { HttpError } from '../errors';
import type { AuthUser } from '../types';

export interface UserCredentials extends AuthUser {
  passwordHash: string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
}

interface CredentialsRow extends UserRow {
  password_hash: string;
}

interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
}

export const toAuthUser = (row: UserRow): AuthUser => ({
  id: row.id,
  name: row.name,
  email: row.email
});

const toCredentials = (row: CredentialsRow): UserCredentials => ({
  ...toAuthUser(row),
  passwordHash: row.password_hash
});

const isUniqueViolation = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === '23505';

export const userRepository = {
  async findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    const result = await db.query<CredentialsRow>(
      'SELECT id, name, email, password_hash FROM users WHERE email = $1',
      [email]
    );
    const row = result.rows[0];
    return row ? toCredentials(row) : null;
  },

  async findById(id: string): Promise<AuthUser | null> {
    const result = await db.query<UserRow>('SELECT id, name, email FROM users WHERE id = $1', [
      id
    ]);
    const row = result.rows[0];
    return row ? toAuthUser(row) : null;
  },

  async create(input: CreateUserInput): Promise<AuthUser> {
    try {
      const result = await db.query<UserRow>(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email`,
        [input.name, input.email, input.passwordHash]
      );
      return toAuthUser(result.rows[0] as UserRow);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new HttpError(409, 'An account with this email already exists.');
      }
      throw error;
    }
  },

  async deleteByEmail(email: string): Promise<void> {
    await db.query('DELETE FROM users WHERE email = $1', [email]);
  }
};
