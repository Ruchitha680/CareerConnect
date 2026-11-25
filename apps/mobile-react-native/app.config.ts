import type { ExpoConfig } from "expo/config";

const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";
const javaUrl = process.env.EXPO_PUBLIC_JAVA_URL ?? "http://localhost:8081";

const config: ExpoConfig = {
  name: "CareerConnect",
  slug: "career-connect",
  version: "0.11.0",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  scheme: "careerconnect",
  plugins: ["expo-router", "expo-secure-store", "expo-notifications"],
  experiments: {
    typedRoutes: false,
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.careerconnect.app",
  },
  android: {
    package: "com.careerconnect.app",
  },
  extra: {
    apiUrl,
    javaUrl,
  },
};

export default config;
