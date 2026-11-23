import type { Identity } from "../types/express";

export interface GraphQLContext {
  identity: Identity;
  token: string;
  requestId?: string;
}
