import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AlertCircle, Eye, EyeOff, Inbox } from 'lucide-react-native';
import { MGR_COLORS, MGR_RADIUS } from '../../theme/managerTokens';

export function MgrPrimaryButton({ title, onPress, disabled = false, loading = false, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled || loading}
      onPress={onPress}
      style={[styles.primaryBtn, (disabled || loading) && styles.disabled, style]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={MGR_COLORS.white} />
      ) : (
        <Text style={styles.primaryBtnText}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

export function MgrSecondaryButton({ title, onPress, disabled = false, style }) {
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

export function MgrStatusBadge({ status }) {
  const label = String(status || '—');
  let bg = '#F5F5F4';
  let color = MGR_COLORS.textSecondary;

  if (['Approved', 'ACTIVE', 'Active', 'VERIFIED'].includes(label)) {
    bg = MGR_COLORS.successBg;
    color = MGR_COLORS.success;
  } else if (['Pending', 'Pending Assignment', 'Under Verification', 'Additional Information Required', 'PENDING'].includes(label)) {
    bg = MGR_COLORS.warningBg;
    color = MGR_COLORS.warning;
  } else if (['Rejected', 'REJECTED', 'SUSPENDED'].includes(label)) {
    bg = MGR_COLORS.dangerBg;
    color = MGR_COLORS.danger;
  } else if (['Duplicate'].includes(label)) {
    bg = MGR_COLORS.infoBg;
    color = MGR_COLORS.info;
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function MgrInput({ label, required = false, error = '', multiline = false, style, ...props }) {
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
        placeholderTextColor={MGR_COLORS.textSecondary}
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

export function MgrPasswordInput({ label, required = false, error = '', style, ...props }) {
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
          placeholderTextColor={MGR_COLORS.textSecondary}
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
          {visible ? <EyeOff size={18} color={MGR_COLORS.primary} /> : <Eye size={18} color={MGR_COLORS.textSecondary} />}
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function MgrEmptyState({ title = 'No records found', subtitle = 'Nothing in your queue right now.' }) {
  return (
    <View style={styles.stateBox}>
      <View style={styles.stateIcon}>
        <Inbox size={26} color={MGR_COLORS.primary} />
      </View>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateSub}>{subtitle}</Text>
    </View>
  );
}

export function MgrErrorState({ message = 'Unable to load operational data.', onRetry }) {
  return (
    <View style={styles.stateBox}>
      <View style={[styles.stateIcon, { backgroundColor: MGR_COLORS.dangerBg }]}>
        <AlertCircle size={26} color={MGR_COLORS.danger} />
      </View>
      <Text style={styles.stateTitle}>Connection Issue</Text>
      <Text style={styles.stateSub}>{message}</Text>
      {onRetry ? <MgrPrimaryButton title="Retry" onPress={onRetry} style={{ marginTop: 14, minWidth: 140 }} /> : null}
    </View>
  );
}

export function MgrSkeletonList({ count = 4 }) {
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
    backgroundColor: MGR_COLORS.accent,
    borderRadius: MGR_RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  primaryBtnText: { color: MGR_COLORS.white, fontSize: 14, fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: MGR_COLORS.surface,
    borderWidth: 1,
    borderColor: MGR_COLORS.border,
    borderRadius: MGR_RADIUS.md,
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  secondaryBtnText: { color: MGR_COLORS.primary, fontSize: 14, fontWeight: '700' },
  disabled: { opacity: 0.55 },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  fieldWrap: { marginBottom: 12 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: MGR_COLORS.textPrimary, marginBottom: 6 },
  req: { color: MGR_COLORS.danger },
  input: {
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
    borderRadius: MGR_RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    minHeight: 46,
    fontSize: 14,
    color: MGR_COLORS.textPrimary,
    backgroundColor: MGR_COLORS.surfaceMuted,
  },
  inputMultiline: { minHeight: 88, textAlignVertical: 'top' },
  inputFocused: { borderColor: MGR_COLORS.accent, backgroundColor: MGR_COLORS.surface },
  inputError: { borderColor: MGR_COLORS.danger },
  fieldError: { fontSize: 11, color: MGR_COLORS.danger, marginTop: 4, fontWeight: '600' },
  pwdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
    borderRadius: MGR_RADIUS.md,
    backgroundColor: MGR_COLORS.surfaceMuted,
    minHeight: 46,
  },
  pwdInput: { flex: 1, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14, color: MGR_COLORS.textPrimary },
  eyeBtn: { paddingHorizontal: 12, paddingVertical: 10 },
  stateBox: { alignItems: 'center', justifyContent: 'center', padding: 28 },
  stateIcon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: MGR_COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  stateTitle: { fontSize: 15, fontWeight: '800', color: MGR_COLORS.textPrimary },
  stateSub: { fontSize: 12, color: MGR_COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  skeletonCard: {
    backgroundColor: MGR_COLORS.surface,
    borderRadius: MGR_RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  skeletonLg: { height: 14, width: '60%', borderRadius: 6, backgroundColor: MGR_COLORS.accentSoft, marginBottom: 8 },
  skeletonSm: { height: 10, width: '38%', borderRadius: 6, backgroundColor: MGR_COLORS.bg },
});
