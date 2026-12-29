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
import { USER_COLORS, USER_RADIUS } from '../../theme/userTokens';

export function EarnPrimaryButton({ title, onPress, disabled = false, loading = false, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled || loading}
      onPress={onPress}
      style={[styles.primaryBtn, (disabled || loading) && styles.disabled, style]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={USER_COLORS.primary} />
      ) : (
        <Text style={styles.primaryBtnText}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

export function EarnSecondaryButton({ title, onPress, disabled = false, style }) {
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

export function EarnStatusBadge({ status }) {
  const label = String(status || '—');
  let bg = '#F1F5F9';
  let color = USER_COLORS.textSecondary;

  if (['Approved', 'ACTIVE', 'Active', 'Paid', 'COMPLETED', 'Verified'].includes(label)) {
    bg = USER_COLORS.successBg;
    color = USER_COLORS.success;
  } else if (
    ['Pending', 'Submitted', 'Pending Assignment', 'Under Verification', 'Processing', 'Pending Review', 'Additional Information Required'].includes(
      label
    )
  ) {
    bg = USER_COLORS.warningBg;
    color = USER_COLORS.warning;
  } else if (['Rejected', 'SUSPENDED', 'Failed'].includes(label)) {
    bg = USER_COLORS.dangerBg;
    color = USER_COLORS.danger;
  } else if (['Duplicate'].includes(label)) {
    bg = '#F3E8FF';
    color = '#7C3AED';
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function EarnInput({ label, required = false, error = '', multiline = false, style, ...props }) {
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
        placeholderTextColor={USER_COLORS.textSecondary}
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

export function EarnPasswordInput({ label, required = false, error = '', style, ...props }) {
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
          placeholderTextColor={USER_COLORS.textSecondary}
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
        >
          {visible ? <EyeOff size={18} color={USER_COLORS.primary} /> : <Eye size={18} color={USER_COLORS.textSecondary} />}
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function EarnWalletHeroCard({
  label = 'Available Balance',
  amount = 0,
  subtitle = '',
  primaryLabel,
  onPrimaryPress,
  secondaryLabel,
  onSecondaryPress,
}) {
  const [hidden, setHidden] = useState(false);
  return (
    <View style={styles.heroCard}>
      <View style={styles.decorOrb} />
      <View style={styles.heroTop}>
        <Text style={styles.heroLabel}>{label}</Text>
        <TouchableOpacity onPress={() => setHidden((v) => !v)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          {hidden ? <EyeOff size={18} color="#CBD5E1" /> : <Eye size={18} color="#CBD5E1" />}
        </TouchableOpacity>
      </View>
      <Text style={styles.heroValue}>
        {hidden ? '₹ •••••' : `₹${Number(amount || 0).toLocaleString('en-IN')}`}
      </Text>
      {subtitle ? <Text style={styles.heroSub}>{subtitle}</Text> : null}

      {(primaryLabel || secondaryLabel) && (
        <View style={styles.heroBtns}>
          {primaryLabel && (
            <TouchableOpacity style={styles.heroPrimaryBtn} onPress={onPrimaryPress} activeOpacity={0.85}>
              <Text style={styles.heroPrimaryText}>{primaryLabel}</Text>
            </TouchableOpacity>
          )}
          {secondaryLabel && (
            <TouchableOpacity style={styles.heroSecBtn} onPress={onSecondaryPress} activeOpacity={0.85}>
              <Text style={styles.heroSecText}>{secondaryLabel}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

export function EarnDonutChart({ title, segments = [] }) {
  const total = segments.reduce((acc, s) => acc + Number(s.value || 0), 0);
  const size = 104;
  const strokeWidth = 13;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <View style={styles.analyticsCard}>
      <Text style={styles.analyticsTitle}>{title}</Text>
      <View style={styles.donutRow}>
        <Svg width={size} height={size}>
          <Circle cx={size / 2} cy={size / 2} r={radius} stroke={USER_COLORS.borderMuted} strokeWidth={strokeWidth} fill="none" />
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
              <Text style={styles.legendLabel}>{s.label}</Text>
              <Text style={styles.legendVal}>{s.display ?? s.value}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

export function EarnEmptyState({ title = 'Nothing here yet', subtitle = 'Start referring to earn rewards.' }) {
  return (
    <View style={styles.stateBox}>
      <View style={styles.stateIcon}>
        <Inbox size={26} color={USER_COLORS.primary} />
      </View>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateSub}>{subtitle}</Text>
    </View>
  );
}

export function EarnErrorState({ message = 'Unable to load data.', onRetry }) {
  return (
    <View style={styles.stateBox}>
      <View style={[styles.stateIcon, { backgroundColor: USER_COLORS.dangerBg }]}>
        <AlertCircle size={26} color={USER_COLORS.danger} />
      </View>
      <Text style={styles.stateTitle}>Something went wrong</Text>
      <Text style={styles.stateSub}>{message}</Text>
      {onRetry ? <EarnPrimaryButton title="Try Again" onPress={onRetry} style={{ marginTop: 14, minWidth: 140 }} /> : null}
    </View>
  );
}

export function EarnSkeletonList({ count = 4 }) {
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

const styles = StyleSheet.create({
  primaryBtn: {
    backgroundColor: USER_COLORS.accent,
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  primaryBtnText: { color: USER_COLORS.primary, fontSize: 14, fontWeight: '800' },
  secondaryBtn: {
    backgroundColor: USER_COLORS.surface,
    borderWidth: 1,
    borderColor: USER_COLORS.border,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  secondaryBtnText: { color: USER_COLORS.primary, fontSize: 14, fontWeight: '700' },
  disabled: { opacity: 0.55 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  fieldWrap: { marginBottom: 12 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: USER_COLORS.textPrimary, marginBottom: 6 },
  req: { color: USER_COLORS.danger },
  input: {
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    borderRadius: USER_RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    minHeight: 46,
    fontSize: 14,
    color: USER_COLORS.textPrimary,
    backgroundColor: USER_COLORS.surfaceMuted,
  },
  inputMultiline: { minHeight: 88, textAlignVertical: 'top' },
  inputFocused: { borderColor: USER_COLORS.blue, backgroundColor: USER_COLORS.surface },
  inputError: { borderColor: USER_COLORS.danger },
  fieldError: { fontSize: 11, color: USER_COLORS.danger, marginTop: 4, fontWeight: '600' },
  pwdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    borderRadius: USER_RADIUS.md,
    backgroundColor: USER_COLORS.surfaceMuted,
    minHeight: 46,
  },
  pwdInput: { flex: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: USER_COLORS.textPrimary },
  eyeBtn: { paddingHorizontal: 12, paddingVertical: 10 },
  heroCard: {
    backgroundColor: USER_COLORS.primary,
    borderRadius: USER_RADIUS.xl,
    padding: 20,
    marginBottom: 16,
    overflow: 'hidden',
  },
  decorOrb: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(20, 90, 145, 0.35)',
    top: -40,
    right: -30,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroLabel: { fontSize: 12, fontWeight: '700', color: '#CBD5E1', letterSpacing: 0.4 },
  heroValue: { fontSize: 32, fontWeight: '800', color: USER_COLORS.white, marginTop: 6 },
  heroSub: { fontSize: 12, color: '#CBD5E1', marginTop: 4 },
  heroBtns: { flexDirection: 'row', gap: 10, marginTop: 16 },
  heroPrimaryBtn: {
    flex: 1,
    backgroundColor: USER_COLORS.accent,
    borderRadius: 999,
    paddingVertical: 11,
    alignItems: 'center',
  },
  heroPrimaryText: { color: USER_COLORS.primary, fontSize: 13, fontWeight: '800' },
  heroSecBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 999,
    paddingVertical: 11,
    alignItems: 'center',
  },
  heroSecText: { color: USER_COLORS.white, fontSize: 13, fontWeight: '700' },
  analyticsCard: {
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    marginBottom: 16,
  },
  analyticsTitle: { fontSize: 14, fontWeight: '800', color: USER_COLORS.primary, marginBottom: 12 },
  donutRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  legendCol: { flex: 1, gap: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 9, height: 9, borderRadius: 5 },
  legendLabel: { flex: 1, fontSize: 12, color: USER_COLORS.textSecondary, fontWeight: '600' },
  legendVal: { fontSize: 12, color: USER_COLORS.primary, fontWeight: '800' },
  stateBox: { alignItems: 'center', justifyContent: 'center', padding: 28 },
  stateIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: USER_COLORS.infoBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  stateTitle: { fontSize: 15, fontWeight: '800', color: USER_COLORS.textPrimary },
  stateSub: { fontSize: 12, color: USER_COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  skeletonCard: {
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  skeletonLg: { height: 14, width: '65%', borderRadius: 6, backgroundColor: USER_COLORS.infoBg, marginBottom: 8 },
  skeletonSm: { height: 10, width: '40%', borderRadius: 6, backgroundColor: USER_COLORS.bg },
});
