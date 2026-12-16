import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { managerMobileService } from '../leads/services/mobileApi';
import { StatusBadge } from '../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../theme/tokens';

export default function ManagerActivityScreen() {
  const { data = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['common-mgr-activity'],
    queryFn: managerMobileService.getActivity,
  });
  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  return (
    <FlatList
      style={styles.container}
      data={data}
      keyExtractor={(i) => i._id}
      onRefresh={refetch}
      refreshing={isRefetching}
      contentContainerStyle={{ paddingBottom: 24 }}
      ListEmptyComponent={<Text style={styles.empty}>No recent activity.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.action}>{item.action}</Text>
            <StatusBadge status={item.newStatus} />
          </View>
          <Text style={styles.leadId}>{item.leadId?.leadId || 'Lead'} • {item.leadId?.projectId?.name || 'Project'}</Text>
          {item.leadId?.customer?.fullName ? (
            <Text style={styles.meta}>
              Customer: {item.leadId.customer.fullName} ({item.leadId.customer.mobile || '—'})
            </Text>
          ) : null}
          {item.leadId?.userId?.fullName ? (
            <Text style={styles.meta}>
              Referred By: {item.leadId.userId.fullName} ({item.leadId.userId.userId || '—'})
            </Text>
          ) : null}
          <Text style={styles.meta}>
            Reward: ₹{item.leadId?.rewardSnapshot?.amount ?? 0} • {new Date(item.createdAt).toLocaleString('en-IN')}
          </Text>
          {item.publicRemarks ? <Text style={styles.remarks}>Remarks: {item.publicRemarks}</Text> : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  action: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  leadId: { fontSize: 12, fontWeight: '700', color: COLORS.blue, marginTop: 4 },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  remarks: { fontSize: 12, color: COLORS.textPrimary, marginTop: 5, fontStyle: 'italic' },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
});
