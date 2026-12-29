import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Bell, LogOut } from 'lucide-react-native';
import BrandLogo from './BrandLogo';
import { COLORS, RADIUS } from '../../theme/tokens';

function getInitials(name = 'Admin') {
  return (
    String(name)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'SA'
  );
}

export default function DashboardHeader({
  name = 'Super Admin',
  subtitle = 'Executive Control Centre',
  unreadCount = 0,
  onProfilePress,
  onNotificationsPress,
  onLogoutPress,
}) {
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        <BrandLogo darkBackground={false} width={132} height={22} />
        <View style={styles.execTag}>
          <Text style={styles.execTagText}>EXECUTIVE PRO • {today}</Text>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.greetingWrap}>
          <Text style={styles.greetingText} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.subtitleText} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>

        <View style={styles.actions}>
          {onNotificationsPress ? (
            <TouchableOpacity style={styles.iconBtn} onPress={onNotificationsPress} activeOpacity={0.8}>
              <Bell size={18} color={COLORS.primary} />
              {unreadCount > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          ) : null}

          {onProfilePress ? (
            <TouchableOpacity style={styles.avatarBtn} onPress={onProfilePress} activeOpacity={0.8}>
              <Text style={styles.avatarText}>{getInitials(name)}</Text>
            </TouchableOpacity>
          ) : null}

          {onLogoutPress ? (
            <TouchableOpacity style={styles.iconBtn} onPress={onLogoutPress} activeOpacity={0.8}>
              <LogOut size={17} color={COLORS.danger} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.bg,
  },
  execTag: {
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  execTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 0.4,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 10,
  },
  greetingWrap: { flex: 1 },
  greetingText: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  subtitleText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { fontSize: 9, fontWeight: '800', color: COLORS.white },
  avatarBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 12, fontWeight: '800', color: COLORS.white },
});
