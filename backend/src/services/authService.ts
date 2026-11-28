import bcrypt from 'bcrypt';
import { HttpError } from '../errors';
import { toAuthUser, userRepository } from '../repositories/userRepository';
import type { AuthUser } from '../types';
import type { LoginInput, RegisterInput } from '../validators/auth';

const SALT_ROUNDS = 10;

export const authService = {
  async register(input: RegisterInput): Promise<AuthUser> {
    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    return userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash
    });
  },

  async login(input: LoginInput): Promise<AuthUser> {
    const credentials = await userRepository.findCredentialsByEmail(input.email);

    if (!credentials || !(await bcrypt.compare(input.password, credentials.passwordHash))) {
      throw new HttpError(401, 'Invalid email or password.');
    }

    return toAuthUser(credentials);
  },

  async getCurrentUser(userId: string): Promise<AuthUser> {
    const user = await userRepository.findById(userId);

    if (!user) {
      throw new HttpError(401, 'Your session is no longer valid. Please log in again.');
    }

    return user;
  }
};
