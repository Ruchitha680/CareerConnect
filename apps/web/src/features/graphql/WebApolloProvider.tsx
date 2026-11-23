import { ApolloProvider } from "@apollo/client/react";
import { useMemo, type ReactNode } from "react";
import { useAuth } from "../auth/AuthProvider";
import { createApolloClient } from "./client";

export function WebApolloProvider({ children }: { children: ReactNode }) {
  const { accessToken } = useAuth();
  const client = useMemo(() => createApolloClient(accessToken), [accessToken]);

  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
