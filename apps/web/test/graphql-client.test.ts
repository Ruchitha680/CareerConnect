import { gql } from "@apollo/client";
import { createApolloClient } from "../src/features/graphql/client";

const originalFetch = global.fetch;

afterAll(() => {
  global.fetch = originalFetch;
});

test("sends the access token to the graphql endpoint", async () => {
  const response = {
    ok: true,
    status: 200,
    statusText: "OK",
    headers: {
      get: (name: string) => (name.toLowerCase() === "content-type" ? "application/json" : null),
    },
    text: async () => JSON.stringify({ data: { __typename: "Query" } }),
    json: async () => ({ data: { __typename: "Query" } }),
  };
  const fetchMock = jest.fn(async () => response as unknown as Response);
  global.fetch = fetchMock as unknown as typeof fetch;

  const client = createApolloClient("access-token");
  await client.query({
    query: gql`
      query Ping {
        __typename
      }
    `,
    fetchPolicy: "network-only",
  });

  const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  const headers = init.headers as Record<string, string> & {
    get?: (name: string) => string | null;
  };
  const authorization =
    headers.Authorization ?? headers.authorization ?? headers.get?.("Authorization") ?? null;
  expect(url).toBe("http://localhost:4000/graphql");
  expect(authorization).toBe("Bearer access-token");
});
