import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { EarnEmptyState, EarnSkeletonList } from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

export default function NotificationsScreen() {
  const qc = useQueryClient();
  const { data: items = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['common-user-notifications'],
    queryFn: userMobileService.getNotifications,
  });

  const readMutation = useMutation({
    mutationFn: userMobileService.markNotificationRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['common-user-notifications'] }),
  });

  if (isLoading) return <EarnSkeletonList count={4} />;

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
      data={items}
      keyExtractor={(item) => item._id}
      onRefresh={refetch}
      refreshing={isRefetching}
      ListEmptyComponent={
        <EarnEmptyState title="No Notifications" subtitle="Updates on your referrals and payouts will appear here." />
      }
      renderItem={({ item }) => (
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.card, !item.isRead && styles.unreadCard]}
          onPress={() => {
            if (!item.isRead) readMutation.mutate(item._id);
          }}
        >
          <View style={styles.row}>
            <Text style={styles.title}>{item.title}</Text>
            {!item.isRead && <View style={styles.dot} />}
          </View>
          <Text style={styles.msg}>{item.message}</Text>
          <Text style={styles.time}>
            {new Date(item.createdAt).toLocaleString('en-IN', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: USER_COLORS.bg, padding: 16 },
  card: {
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.md,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  unreadCard: { borderColor: USER_COLORS.accent, backgroundColor: USER_COLORS.accentSoft },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: USER_COLORS.accent },
  title: { fontSize: 14, fontWeight: '800', color: USER_COLORS.textPrimary, flex: 1 },
  msg: { fontSize: 12, color: USER_COLORS.textSecondary, marginTop: 4 },
  time: { fontSize: 10, color: USER_COLORS.textSecondary, marginTop: 6 },
});
