import { AuthProvider } from "../features/auth/AuthProvider";
import { AppRoutes } from "./routes";
import { SiteLayout } from "./SiteLayout";
import { ThemeProvider } from "./ThemeProvider";

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SiteLayout>
          <AppRoutes />
        </SiteLayout>
      </AuthProvider>
    </ThemeProvider>
  );
}
