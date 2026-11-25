import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { GRAPHQL_URL } from "./config";

export function createMobileApolloClient(accessToken: string | null) {
  const httpLink = new HttpLink({ uri: GRAPHQL_URL });
  const authLink = setContext((_operation, previousContext) => {
    const headers = (previousContext.headers ?? {}) as Record<string, string>;
    if (!accessToken) {
      return { headers };
    }
    return { headers: { ...headers, Authorization: `Bearer ${accessToken}` } };
  });

  return new ApolloClient({
    link: authLink.concat(httpLink),
    cache: new InMemoryCache(),
  });
}
