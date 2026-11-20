import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { API_BASE_URL } from "../../lib/config";

export function createApolloClient(accessToken: string | null) {
  const httpLink = new HttpLink({
    uri: `${API_BASE_URL}/graphql`,
    credentials: "include",
  });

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
