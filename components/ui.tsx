import FontAwesome from '@expo/vector-icons/FontAwesome';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, MAX_CONTENT_WIDTH, radius } from '@/constants/theme';

type IconName = ComponentProps<typeof FontAwesome>['name'];

/** Scrollable page with a centred, width-limited content column. */
export function Screen({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent}>
      <View style={styles.column}>{children}</View>
    </ScrollView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

type ButtonVariant = 'primary' | 'secondary' | 'danger';

export function Button({
  label,
  onPress,
  icon,
  variant = 'primary',
  disabled = false,
  loading = false,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
}) {
  const isPrimary = variant === 'primary';
  const fg = isPrimary || variant === 'danger' ? '#fff' : colors.brand;
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'danger' && styles.buttonDanger,
        pressed && styles.buttonPressed,
        inactive && styles.buttonDisabled,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        icon && <FontAwesome name={icon} size={18} color={fg} />
      )}
      <Text style={[styles.buttonLabel, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

type Tone = 'info' | 'ok' | 'warn' | 'danger';

const TONES: Record<Tone, { bg: string; fg: string; icon: IconName }> = {
  info: { bg: colors.brandTint, fg: colors.brandDark, icon: 'info-circle' },
  ok: { bg: colors.okTint, fg: colors.ok, icon: 'check-circle' },
  warn: { bg: colors.warnTint, fg: colors.warn, icon: 'exclamation-circle' },
  danger: { bg: colors.dangerTint, fg: colors.danger, icon: 'exclamation-triangle' },
};

export function Callout({
  tone = 'info',
  title,
  children,
}: {
  tone?: Tone;
  title?: string;
  children: ReactNode;
}) {
  const t = TONES[tone];
  return (
    <View style={[styles.callout, { backgroundColor: t.bg }]} accessibilityRole="summary">
      <FontAwesome name={t.icon} size={18} color={t.fg} style={styles.calloutIcon} />
      <View style={styles.calloutBody}>
        {title && <Text style={[styles.calloutTitle, { color: t.fg }]}>{title}</Text>}
        {typeof children === 'string' ? (
          <Text style={styles.calloutText}>{children}</Text>
        ) : (
          children
        )}
      </View>
    </View>
  );
}

export function Bullet({ children }: { children: ReactNode }) {
  return (
    <View style={styles.bullet}>
      <Text style={styles.bulletDot}>•</Text>
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );
}

export const text = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '700', color: colors.ink, letterSpacing: -0.3 },
  h2: { fontSize: 18, fontWeight: '700', color: colors.ink, marginBottom: 8 },
  body: { fontSize: 16, lineHeight: 24, color: colors.ink },
  muted: { fontSize: 14, lineHeight: 20, color: colors.muted },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  screenContent: { padding: 20, paddingBottom: 48, alignItems: 'center' },
  column: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, gap: 16 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    gap: 12,
  },
  button: {
    minHeight: 52,
    borderRadius: radius.md,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonPrimary: { backgroundColor: colors.brand },
  buttonSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.brand,
  },
  buttonDanger: { backgroundColor: colors.danger },
  buttonPressed: { opacity: 0.85 },
  buttonDisabled: { opacity: 0.5 },
  buttonLabel: { fontSize: 16, fontWeight: '600' },
  callout: { flexDirection: 'row', borderRadius: radius.md, padding: 14, gap: 10 },
  calloutIcon: { marginTop: 2 },
  calloutBody: { flex: 1, gap: 4 },
  calloutTitle: { fontSize: 16, fontWeight: '700' },
  calloutText: { fontSize: 15, lineHeight: 22, color: colors.ink },
  bullet: { flexDirection: 'row', gap: 8 },
  bulletDot: { fontSize: 15, lineHeight: 22, color: colors.muted },
  bulletText: { flex: 1, fontSize: 15, lineHeight: 22, color: colors.ink },
});
