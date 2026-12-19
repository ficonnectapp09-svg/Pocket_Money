import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Bell, LogOut } from 'lucide-react-native';
import BrandLogo from './BrandLogo';
import { COLORS, RADIUS } from '../../theme/tokens';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function getInitials(name = 'Admin') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'SA';
}

export default function DashboardHeader({
  name = 'Super Admin',
  subtitle = 'Enterprise Control Centre',
  unreadCount = 0,
  onProfilePress,
  onNotificationsPress,
  onLogoutPress,
}) {
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        <BrandLogo darkBackground={false} width={136} height={24} />
        <Text style={styles.dateText}>{today}</Text>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.greetingWrap}>
          <Text style={styles.greetingText} numberOfLines={1}>
            {getGreeting()}, {name}
          </Text>
          <Text style={styles.subtitleText} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>

        <View style={styles.actions}>
          {onNotificationsPress ? (
            <TouchableOpacity style={styles.iconBtn} onPress={onNotificationsPress} activeOpacity={0.8}>
              <Bell size={18} color={COLORS.navy} />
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
    backgroundColor: COLORS.white,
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
  dateText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    gap: 10,
  },
  greetingWrap: {
    flex: 1,
  },
  greetingText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.navy,
  },
  subtitleText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '800',
  },
  avatarBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.yellow,
    fontSize: 13,
    fontWeight: '800',
  },
});
