import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { AlertCircle, Eye, EyeOff, Inbox } from 'lucide-react-native';
import { COLORS, RADIUS } from '../../theme/tokens';

export function PrimaryButton({ title, onPress, disabled = false, loading = false, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled || loading}
      onPress={onPress}
      style={[styles.primaryBtn, (disabled || loading) && styles.disabled, style]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={COLORS.white} />
      ) : (
        <Text style={styles.primaryBtnText}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

export function SecondaryButton({ title, onPress, disabled = false, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled}
      onPress={onPress}
      style={[styles.secondaryBtn, disabled && styles.disabled, style]}
    >
      <Text style={styles.secondaryBtnText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function DangerButton({ title, onPress, disabled = false, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled}
      onPress={onPress}
      style={[styles.dangerBtn, disabled && styles.disabled, style]}
    >
      <Text style={styles.dangerBtnText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function StatusBadge({ status }) {
  const label = String(status || '—');
  let bg = '#F1F5F9';
  let color = COLORS.textSecondary;
  let dot = COLORS.textSecondary;

  if (['Approved', 'ACTIVE', 'Active', 'Paid', 'COMPLETED', 'RESOLVED'].includes(label)) {
    bg = COLORS.successBg;
    color = COLORS.success;
    dot = COLORS.success;
  } else if (
    ['Pending', 'Pending Assignment', 'Under Verification', 'Processing', 'OPEN', 'IN_PROGRESS', 'Paused'].includes(
      label
    )
  ) {
    bg = COLORS.warningBg;
    color = COLORS.warning;
    dot = COLORS.warning;
  } else if (['Rejected', 'SUSPENDED', 'Failed', 'INACTIVE', 'Archived'].includes(label)) {
    bg = COLORS.dangerBg;
    color = COLORS.danger;
    dot = COLORS.danger;
  } else if (['Duplicate', 'Draft'].includes(label)) {
    bg = COLORS.accentSoft;
    color = COLORS.accent;
    dot = COLORS.accent;
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <View style={[styles.badgeDot, { backgroundColor: dot }]} />
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function ExecutiveInput({
  label,
  required = false,
  error = '',
  style,
  multiline = false,
  ...props
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.fieldWrap, style]}>
      {label ? (
        <Text style={styles.fieldLabel}>
          {label}
          {required ? <Text style={styles.req}> *</Text> : null}
        </Text>
      ) : null}
      <TextInput
        placeholderTextColor="#94A3B8"
        multiline={multiline}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          focused && styles.inputFocused,
          error ? styles.inputError : null,
        ]}
        {...props}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function PasswordInput({ label, required = false, error = '', style, ...props }) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.fieldWrap, style]}>
      {label ? (
        <Text style={styles.fieldLabel}>
          {label}
          {required ? <Text style={styles.req}> *</Text> : null}
        </Text>
      ) : null}
      <View style={[styles.pwdRow, focused && styles.inputFocused, error ? styles.inputError : null]}>
        <TextInput
          placeholderTextColor="#94A3B8"
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.pwdInput}
          {...props}
        />
        <TouchableOpacity
          onPress={() => setVisible((v) => !v)}
          style={styles.eyeBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Toggle password visibility"
        >
          {visible ? <EyeOff size={18} color={COLORS.textSecondary} /> : <Eye size={18} color={COLORS.textSecondary} />}
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function SectionHeader({ title, actionLabel, onActionPress }) {
  return (
    <View style={styles.secHeader}>
      <Text style={styles.secTitle}>{title}</Text>
      {actionLabel && onActionPress ? (
        <TouchableOpacity onPress={onActionPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.secAction}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function EmptyState({ title = 'No records found', subtitle = 'Nothing to display right now.' }) {
  return (
    <View style={styles.stateBox}>
      <View style={styles.stateIconWrap}>
        <Inbox size={26} color={COLORS.textSecondary} />
      </View>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateSub}>{subtitle}</Text>
    </View>
  );
}

export function ErrorState({ message = 'Unable to load data.', onRetry }) {
  return (
    <View style={styles.stateBox}>
      <View style={[styles.stateIconWrap, { backgroundColor: COLORS.dangerBg }]}>
        <AlertCircle size={26} color={COLORS.danger} />
      </View>
      <Text style={styles.stateTitle}>Request Failed</Text>
      <Text style={styles.stateSub}>{message}</Text>
      {onRetry ? <PrimaryButton title="Retry" onPress={onRetry} style={{ marginTop: 14, minWidth: 140 }} /> : null}
    </View>
  );
}

export function SkeletonList({ count = 4 }) {
  return (
    <View style={{ padding: 16, gap: 10 }}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} style={styles.skeletonCard}>
          <View style={styles.skeletonLg} />
          <View style={styles.skeletonSm} />
        </View>
      ))}
    </View>
  );
}

export function BalanceCard({
  label = 'Platform Liquidity',
  amount = 0,
  subtitle = '',
  primaryLabel,
  onPrimaryPress,
  secondaryLabel,
  onSecondaryPress,
}) {
  return (
    <View style={styles.execCard}>
      <View style={styles.execTopRow}>
        <Text style={styles.execLabel}>{label}</Text>
        <View style={styles.execPill}>
          <Text style={styles.execPillText}>LIVE LEDGER</Text>
        </View>
      </View>
      <Text style={styles.execValue}>₹{Number(amount || 0).toLocaleString('en-IN')}</Text>
      {subtitle ? <Text style={styles.execSub}>{subtitle}</Text> : null}

      {(primaryLabel || secondaryLabel) && (
        <View style={styles.execActions}>
          {primaryLabel && (
            <TouchableOpacity style={styles.execPrimaryBtn} onPress={onPrimaryPress} activeOpacity={0.85}>
              <Text style={styles.execPrimaryText}>{primaryLabel}</Text>
            </TouchableOpacity>
          )}
          {secondaryLabel && (
            <TouchableOpacity style={styles.execSecondaryBtn} onPress={onSecondaryPress} activeOpacity={0.85}>
              <Text style={styles.execSecondaryText}>{secondaryLabel}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

export function DonutChart({ title, segments = [] }) {
  const total = segments.reduce((acc, s) => acc + Number(s.value || 0), 0);
  const size = 104;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <View style={styles.analyticsCard}>
      <Text style={styles.analyticsTitle}>{title}</Text>
      <View style={styles.donutRow}>
        <Svg width={size} height={size}>
          <Circle cx={size / 2} cy={size / 2} r={radius} stroke="#E2E8F0" strokeWidth={strokeWidth} fill="none" />
          {total > 0 &&
            segments.map((seg, idx) => {
              const val = Number(seg.value || 0);
              const dash = (val / total) * circumference;
              const currentOffset = offset;
              offset += dash;
              return (
                <Circle
                  key={idx}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={-currentOffset}
                  rotation="-90"
                  origin={`${size / 2}, ${size / 2}`}
                  fill="none"
                />
              );
            })}
        </Svg>
        <View style={styles.legendCol}>
          {segments.map((s, idx) => (
            <View key={idx} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: s.color }]} />
              <Text style={styles.legendLabel} numberOfLines={1}>
                {s.label}
              </Text>
              <Text style={styles.legendVal}>{s.value ?? 0}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  primaryBtnText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  secondaryBtnText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700' },
  dangerBtn: {
    backgroundColor: COLORS.dangerBg,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: RADIUS.md,
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  dangerBtnText: { color: COLORS.danger, fontSize: 14, fontWeight: '700' },
  disabled: { opacity: 0.55 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  fieldWrap: { marginBottom: 12 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 6 },
  req: { color: COLORS.danger },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    minHeight: 46,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
  },
  inputMultiline: { minHeight: 88, textAlignVertical: 'top' },
  inputFocused: { borderColor: COLORS.accent },
  inputError: { borderColor: COLORS.danger },
  fieldError: { fontSize: 11, color: COLORS.danger, marginTop: 4, fontWeight: '600' },
  pwdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    minHeight: 46,
  },
  pwdInput: { flex: 1, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14, color: COLORS.textPrimary },
  eyeBtn: { paddingHorizontal: 12, paddingVertical: 10 },
  secHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 6,
  },
  secTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: 0.2 },
  secAction: { fontSize: 12, fontWeight: '700', color: COLORS.accent },
  stateBox: { alignItems: 'center', justifyContent: 'center', padding: 28 },
  stateIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  stateTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  stateSub: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  skeletonCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  skeletonLg: { height: 14, width: '65%', borderRadius: 6, backgroundColor: '#E2E8F0', marginBottom: 8 },
  skeletonSm: { height: 10, width: '40%', borderRadius: 6, backgroundColor: '#F1F5F9' },
  execCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: 18,
    marginBottom: 14,
  },
  execTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  execLabel: { fontSize: 12, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.7 },
  execPill: {
    backgroundColor: 'rgba(37,99,235,0.22)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  execPillText: { fontSize: 10, fontWeight: '800', color: '#93C5FD', letterSpacing: 0.5 },
  execValue: { fontSize: 30, fontWeight: '800', color: COLORS.white, marginTop: 8 },
  execSub: { fontSize: 12, color: '#CBD5E1', marginTop: 4 },
  execActions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  execPrimaryBtn: {
    flex: 1,
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  execPrimaryText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  execSecondaryBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  execSecondaryText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  analyticsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  analyticsTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 12 },
  donutRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  legendCol: { flex: 1, gap: 6 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { flex: 1, fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  legendVal: { fontSize: 12, color: COLORS.textPrimary, fontWeight: '800' },
});
