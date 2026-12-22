import { useMemo } from "react";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import type { StyleProp, TextStyle } from "react-native";
import { FONT_FAMILY } from "../theme/typography";

const lightColors = {
  primary: "#2563eb",
  danger: "#dc2626",
  buttonSecondary: "#6b7280",
  text: "#111827",
  muted: "#6b7280",
  border: "#e5e7eb",
  surface: "#ffffff",
  background: "#f9fafb",
  success: "#059669",
  star: "#d97706",
  avatar: "#eef2ff",
  avatarText: "#4f46e5",
  subtleSurface: "#f8fafc",
  badge: "#eef2ff",
  badgeSuccess: "#d1fae5",
  badgeWarning: "#fef3c7",
};

export type Palette = typeof lightColors;

const darkColors: Palette = {
  primary: "#2563eb",
  danger: "#dc2626",
  buttonSecondary: "#475569",
  text: "#f9fafb",
  muted: "#9ca3af",
  border: "#374151",
  surface: "#1f2937",
  background: "#111827",
  success: "#34d399",
  star: "#fbbf24",
  avatar: "#3730a3",
  avatarText: "#e0e7ff",
  subtleSurface: "#111827",
  badge: "#312e81",
  badgeSuccess: "#064e3b",
  badgeWarning: "#78350f",
};

export function useColors(): Palette {
  return useColorScheme() === "dark" ? darkColors : lightColors;
}

function useThemeStyles() {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return { colors, styles };
}

export function Screen({ children }: { children: ReactNode }) {
  const { styles } = useThemeStyles();
  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.screen}>
      {children}
    </ScrollView>
  );
}

export function Card({ children }: { children: ReactNode }) {
  const { styles } = useThemeStyles();
  return <View style={styles.card}>{children}</View>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  const { styles } = useThemeStyles();
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export function Title({ children }: { children: ReactNode }) {
  const { styles } = useThemeStyles();
  return <Text style={styles.title}>{children}</Text>;
}

export function Label({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const { styles } = useThemeStyles();
  return <Text style={[styles.label, style]}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
  loading?: boolean;
}) {
  const { colors, styles } = useThemeStyles();
  const background =
    variant === "danger"
      ? colors.danger
      : variant === "secondary"
        ? colors.buttonSecondary
        : colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background },
        pressed && styles.pressed,
        (disabled || loading) && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#ffffff" />
      ) : (
        <Text style={styles.buttonText}>{label}</Text>
      )}
    </Pressable>
  );
}

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  multiline = false,
  keyboardType = "default",
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  multiline?: boolean;
  keyboardType?: "default" | "email-address" | "numeric";
}) {
  const { styles } = useThemeStyles();
  return (
    <View style={styles.field}>
      <Label>{label}</Label>
      <TextInput
        style={[styles.input, multiline && styles.multiline]}
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === "email-address" ? "none" : "sentences"}
      />
    </View>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warning";
}) {
  const { styles } = useThemeStyles();
  return (
    <View
      style={[
        styles.badge,
        tone === "success" && styles.badgeSuccess,
        tone === "warning" && styles.badgeWarning,
      ]}
    >
      <Text style={styles.badgeText}>{children}</Text>
    </View>
  );
}

export function LoadingState({ message = "Loading..." }: { message?: string }) {
  const { colors, styles } = useThemeStyles();
  return (
    <View style={styles.state}>
      <ActivityIndicator color={colors.primary} />
      <Text style={styles.stateText}>{message}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { styles } = useThemeStyles();
  return (
    <View style={styles.state}>
      <Text style={styles.errorText}>{message}</Text>
      {onRetry ? <Button label="Try again" onPress={onRetry} variant="secondary" /> : null}
    </View>
  );
}

export function EmptyState({ message }: { message: string }) {
  const { styles } = useThemeStyles();
  return (
    <View style={styles.state}>
      <Text style={styles.stateText}>{message}</Text>
    </View>
  );
}

function createStyles(colors: Palette) {
  return StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.background },
    screen: {
      padding: 16,
      paddingBottom: 32,
      gap: 12,
      width: "100%",
      maxWidth: 760,
      alignSelf: "center",
    },
    card: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 12,
      padding: 16,
      gap: 8,
    },
    title: { fontFamily: FONT_FAMILY, fontSize: 26, fontWeight: "700", color: colors.text },
    sectionTitle: {
      fontFamily: FONT_FAMILY,
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
    },
    label: { fontFamily: FONT_FAMILY, fontSize: 13, fontWeight: "600", color: colors.muted },
    field: { gap: 6 },
    input: {
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 10,
      backgroundColor: colors.surface,
      paddingHorizontal: 12,
      paddingVertical: 10,
      color: colors.text,
      fontFamily: FONT_FAMILY,
    },
    multiline: { minHeight: 80, textAlignVertical: "top" },
    button: {
      borderRadius: 10,
      paddingVertical: 12,
      paddingHorizontal: 16,
      alignItems: "center",
    },
    buttonText: { fontFamily: FONT_FAMILY, color: "#ffffff", fontWeight: "700" },
    pressed: { opacity: 0.8 },
    disabled: { opacity: 0.5 },
    badge: {
      alignSelf: "flex-start",
      backgroundColor: colors.badge,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    badgeSuccess: { backgroundColor: colors.badgeSuccess },
    badgeWarning: { backgroundColor: colors.badgeWarning },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.avatar,
    },
    avatarText: {
      fontFamily: FONT_FAMILY,
      fontSize: 24,
      fontWeight: "700",
      color: colors.avatarText,
    },
    subtleSurface: {
      backgroundColor: colors.subtleSurface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 12,
      gap: 6,
    },
    badgeText: {
      fontFamily: FONT_FAMILY,
      color: colors.text,
      fontSize: 12,
      fontWeight: "600",
    },
    state: { padding: 24, alignItems: "center", gap: 10 },
    stateText: { fontFamily: FONT_FAMILY, color: colors.muted, textAlign: "center" },
    errorText: { fontFamily: FONT_FAMILY, color: colors.danger, textAlign: "center" },
  });
}
