import type { AuthContextValue } from "../src/features/auth/AuthProvider";
import type { AuthUser } from "../src/types/auth";

export const sampleUser: AuthUser = {
  id: "10000000-0000-4000-8000-000000000001",
  email: "seeker@careerconnect.local",
  fullName: "Asha Seeker",
  role: "JOB_SEEKER",
  status: "ACTIVE",
  emailVerified: true,
};

export function mockAuth(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    status: "authenticated",
    user: sampleUser,
    accessToken: "access-token",
    login: jest.fn(async () => undefined),
    register: jest.fn(async () => ({ user: sampleUser })),
    verifyEmail: jest.fn(async () => undefined),
    forgotPassword: jest.fn(async () => ({})),
    resetPassword: jest.fn(async () => undefined),
    logout: jest.fn(async () => undefined),
    ...overrides,
  };
}
