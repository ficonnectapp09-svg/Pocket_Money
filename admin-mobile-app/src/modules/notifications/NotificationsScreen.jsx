import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function NotificationsScreen() {
  const qc = useQueryClient();
  const { data: items = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-notifications'],
    queryFn: adminService.getNotifications,
  });

  const readMutation = useMutation({
    mutationFn: adminService.markNotificationRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-mobile-notifications'] }),
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;

  return (
    <FlatList
      style={styles.container}
      data={items}
      keyExtractor={(i) => i._id}
      onRefresh={refetch}
      refreshing={isRefetching}
      ListEmptyComponent={<Text style={styles.empty}>No notifications yet.</Text>}
      renderItem={({ item }) => (
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.card, !item.isRead && styles.unread]}
          onPress={() => {
            if (!item.isRead) readMutation.mutate(item._id);
          }}
        >
          <View style={styles.row}>
            <Text style={styles.title}>{item.title}</Text>
            {!item.isRead && <View style={styles.dot} />}
          </View>
          <Text style={styles.msg}>{item.message}</Text>
          <Text style={styles.time}>{new Date(item.createdAt).toLocaleString('en-IN')}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  unread: { backgroundColor: COLORS.mint, borderColor: COLORS.navy },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.navy },
  title: { fontSize: 14, fontWeight: '800', color: COLORS.navy, flex: 1 },
  msg: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  time: { fontSize: 10, color: COLORS.textSecondary, marginTop: 6 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
});
