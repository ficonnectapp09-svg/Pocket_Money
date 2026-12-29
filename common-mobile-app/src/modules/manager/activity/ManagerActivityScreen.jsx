import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { managerMobileService } from '../leads/services/mobileApi';
import {
  MgrEmptyState,
  MgrSkeletonList,
  MgrStatusBadge,
} from '../../../components/manager/OperationsUI';
import { MGR_COLORS, MGR_RADIUS } from '../../../theme/managerTokens';

export default function ManagerActivityScreen() {
  const { data = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['common-mgr-activity'],
    queryFn: managerMobileService.getActivity,
  });

  if (isLoading) return <MgrSkeletonList count={4} />;

  return (
    <FlatList
      style={styles.container}
      data={data}
      keyExtractor={(i) => i._id}
      onRefresh={refetch}
      refreshing={isRefetching}
      contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
      ListEmptyComponent={
        <MgrEmptyState title="No Recent Activity" subtitle="Lead verification actions will appear chronologically." />
      }
      renderItem={({ item, index }) => (
        <View style={styles.timelineRow}>
          <View style={styles.railCol}>
            <View style={styles.dot} />
            {index < data.length - 1 ? <View style={styles.rail} /> : null}
          </View>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.action}>{item.action}</Text>
              <MgrStatusBadge status={item.newStatus} />
            </View>
            <Text style={styles.leadId}>
              {item.leadId?.leadId || 'Lead'} • {item.leadId?.projectId?.name || 'Project'}
            </Text>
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
              Reward: ₹{item.leadId?.rewardSnapshot?.amount ?? 0} •{' '}
              {new Date(item.createdAt).toLocaleString('en-IN')}
            </Text>
            {item.publicRemarks ? <Text style={styles.remarks}>Remarks: {item.publicRemarks}</Text> : null}
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: MGR_COLORS.bg, padding: 16 },
  timelineRow: { flexDirection: 'row', alignItems: 'stretch', gap: 10 },
  railCol: { width: 16, alignItems: 'center', paddingTop: 14 },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: MGR_COLORS.accent,
    borderWidth: 2,
    borderColor: MGR_COLORS.accentSoft,
  },
  rail: { flex: 1, width: 2, backgroundColor: MGR_COLORS.border, marginTop: 4 },
  card: {
    flex: 1,
    backgroundColor: MGR_COLORS.surface,
    borderRadius: MGR_RADIUS.lg,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  action: { fontSize: 13, fontWeight: '800', color: MGR_COLORS.primary, flex: 1 },
  leadId: { fontSize: 12, fontWeight: '700', color: MGR_COLORS.accent, marginTop: 4 },
  meta: { fontSize: 12, color: MGR_COLORS.textSecondary, marginTop: 3 },
  remarks: { fontSize: 12, color: MGR_COLORS.textPrimary, marginTop: 6, fontStyle: 'italic' },
});
