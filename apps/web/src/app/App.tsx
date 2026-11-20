import { AuthProvider } from "../features/auth/AuthProvider";
import { WebApolloProvider } from "../features/graphql/WebApolloProvider";
import { AppRoutes } from "./routes";
import { SiteLayout } from "./SiteLayout";
import { ThemeProvider } from "./ThemeProvider";

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WebApolloProvider>
          <SiteLayout>
            <AppRoutes />
          </SiteLayout>
        </WebApolloProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
