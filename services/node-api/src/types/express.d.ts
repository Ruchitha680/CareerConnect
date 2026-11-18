export type Role = "JOB_SEEKER" | "RECRUITER" | "ADMIN";

export interface Identity {
  userId: string;
  roles: Role[];
}

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      identity?: Identity;
    }
  }
}

export {};
