import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS, RADIUS } from '../../theme/tokens';

export function PrimaryButton({ title, onPress, disabled = false, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled}
      onPress={onPress}
      style={[styles.primaryBtn, disabled && styles.disabled, style]}
    >
      <Text style={styles.primaryBtnText}>{title}</Text>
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

export function StatusBadge({ status }) {
  const label = String(status || '—');
  let bg = '#F1F5F9';
  let color = COLORS.textSecondary;
  if (['Approved', 'ACTIVE', 'Active', 'Paid', 'COMPLETED'].includes(label)) {
    bg = COLORS.successBg;
    color = COLORS.success;
  } else if (['Pending', 'Under Verification', 'Processing', 'OPEN'].includes(label)) {
    bg = COLORS.warningBg;
    color = COLORS.warning;
  } else if (['Rejected', 'SUSPENDED', 'Failed'].includes(label)) {
    bg = COLORS.dangerBg;
    color = COLORS.danger;
  }
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function BalanceCard({
  label = 'Available Balance',
  amount = 0,
  subtitle = '',
  primaryLabel,
  onPrimaryPress,
  secondaryLabel,
  onSecondaryPress,
}) {
  return (
    <View style={styles.balanceCard}>
      {/* Subtle geometric accent */}
      <View style={styles.curveOne} />
      <View style={styles.curveTwo} />
      <Text style={styles.balanceLabel}>{label}</Text>
      <Text style={styles.balanceValue}>₹{Number(amount || 0).toLocaleString('en-IN')}</Text>
      {subtitle ? <Text style={styles.balanceSubtitle}>{subtitle}</Text> : null}

      {(primaryLabel || secondaryLabel) && (
        <View style={styles.balanceActions}>
          {primaryLabel && (
            <TouchableOpacity style={styles.balancePrimaryBtn} onPress={onPrimaryPress}>
              <Text style={styles.balancePrimaryText}>{primaryLabel}</Text>
            </TouchableOpacity>
          )}
          {secondaryLabel && (
            <TouchableOpacity style={styles.balanceSecondaryBtn} onPress={onSecondaryPress}>
              <Text style={styles.balanceSecondaryText}>{secondaryLabel}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

export function DonutChart({ title, segments = [] }) {
  const total = segments.reduce((acc, s) => acc + Number(s.value || 0), 0);
  const size = 110;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <View style={styles.analyticsCard}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.donutRow}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
            fill="none"
          />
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
                  strokeLinecap="butt"
                  rotation="-90"
                  origin={`${size / 2}, ${size / 2}`}
                  fill="none"
                />
              );
            })}
        </Svg>

        <View style={styles.legendCol}>
          {segments.map((seg, idx) => (
            <View key={idx} style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
              <Text style={styles.legendLabel} numberOfLines={1}>{seg.label}</Text>
              <Text style={styles.legendVal}>{seg.display ?? seg.value}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  primaryBtn: {
    backgroundColor: COLORS.yellow,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  primaryBtnText: { color: COLORS.navy, fontWeight: '700', fontSize: 15 },
  secondaryBtn: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  secondaryBtnText: { color: COLORS.textPrimary, fontWeight: '600', fontSize: 14 },
  disabled: { opacity: 0.55 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  balanceCard: {
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.xl,
    padding: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  curveOne: {
    position: 'absolute',
    right: -30,
    top: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,201,0,0.12)',
  },
  curveTwo: {
    position: 'absolute',
    right: 20,
    bottom: -50,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(20,90,145,0.45)',
  },
  balanceLabel: { fontSize: 12, fontWeight: '600', color: COLORS.yellow, textTransform: 'uppercase', letterSpacing: 0.8 },
  balanceValue: { fontSize: 34, fontWeight: '800', color: COLORS.white, marginTop: 6 },
  balanceSubtitle: { fontSize: 12, color: '#CBD5E1', marginTop: 4 },
  balanceActions: { flexDirection: 'row', gap: 10, marginTop: 18 },
  balancePrimaryBtn: {
    flex: 1,
    backgroundColor: COLORS.yellow,
    borderRadius: RADIUS.md,
    paddingVertical: 11,
    alignItems: 'center',
  },
  balancePrimaryText: { color: COLORS.navy, fontWeight: '700', fontSize: 13 },
  balanceSecondaryBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: RADIUS.md,
    paddingVertical: 11,
    alignItems: 'center',
  },
  balanceSecondaryText: { color: COLORS.white, fontWeight: '600', fontSize: 13 },
  analyticsCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 14 },
  donutRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  legendCol: { flex: 1, gap: 8 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { flex: 1, fontSize: 12, color: COLORS.textSecondary },
  legendVal: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
});
