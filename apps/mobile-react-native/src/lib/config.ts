function cleanUrl(value: string): string {
  return value.replace(/\/+$/, "");
}

export const API_BASE_URL = cleanUrl(process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000");
export const JAVA_BASE_URL = cleanUrl(process.env.EXPO_PUBLIC_JAVA_URL ?? "http://localhost:8081");
export const GRAPHQL_URL = `${API_BASE_URL}/graphql`;
