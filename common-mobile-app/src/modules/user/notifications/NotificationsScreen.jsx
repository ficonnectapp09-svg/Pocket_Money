import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { COLORS, RADIUS } from '../../../theme/tokens';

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

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;

  return (
    <FlatList
      style={styles.container}
      data={items}
      keyExtractor={(item) => item._id}
      onRefresh={refetch}
      refreshing={isRefetching}
      ListEmptyComponent={<Text style={styles.empty}>No notifications yet.</Text>}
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
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  unreadCard: { borderColor: COLORS.navy, backgroundColor: COLORS.mint },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.navy },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, flex: 1 },
  msg: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  time: { fontSize: 10, color: COLORS.textSecondary, marginTop: 6 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
});
