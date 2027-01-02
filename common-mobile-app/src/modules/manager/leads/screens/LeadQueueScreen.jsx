import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, Search, X } from 'lucide-react-native';
import { managerMobileService } from '../services/mobileApi';
import {
  MgrEmptyState,
  MgrErrorState,
  MgrSkeletonList,
  MgrStatusBadge,
} from '../../../../components/manager/OperationsUI';
import { MGR_COLORS, MGR_RADIUS } from '../../../../theme/managerTokens';

const STATUS_FILTERS = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Pending Assignment', value: 'Pending Assignment' },
  { label: 'Under Verification', value: 'Under Verification' },
  { label: 'Info Needed', value: 'Additional Information Required' },
  { label: 'Approved', value: 'Approved' },
  { label: 'Rejected', value: 'Rejected' },
  { label: 'Duplicate', value: 'Duplicate' },
];

export default function LeadQueueScreen({ navigation }) {
  const [status, setStatus] = useState('');
  const [projectId, setProjectId] = useState('');
  const [search, setSearch] = useState('');

  const { data: projectsRes } = useQuery({
    queryKey: ['common-mgr-projects'],
    queryFn: () => managerMobileService.getProjects({ limit: 100 }),
  });
  const projects = useMemo(
    () => (Array.isArray(projectsRes) ? projectsRes : projectsRes?.items || []),
    [projectsRes]
  );

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['common-mgr-leads', status, projectId, search],
    queryFn: () =>
      managerMobileService.getLeadQueue({
        status: status || undefined,
        projectId: projectId || undefined,
        search: search.trim() || undefined,
        limit: 100,
      }),
  });

  const leads = useMemo(() => (Array.isArray(data) ? data : data?.items || []), [data]);
  const hasFilters = Boolean(status || projectId || search.trim());

  if (isLoading) return <MgrSkeletonList count={5} />;
  if (isError) {
    return (
      <MgrErrorState
        message={error?.response?.data?.message || 'Failed to load CRM lead queue.'}
        onRetry={refetch}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <Search size={16} color={MGR_COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search Lead ID, customer, or referrer..."
          placeholderTextColor={MGR_COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
        {hasFilters ? (
          <TouchableOpacity
            onPress={() => {
              setStatus('');
              setProjectId('');
              setSearch('');
            }}
            style={styles.clearBtn}
          >
            <X size={14} color={MGR_COLORS.primary} />
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={{ gap: 8, alignItems: 'center' }}
      >
        <TouchableOpacity
          style={[styles.pill, !projectId && styles.pillActive]}
          onPress={() => setProjectId('')}
        >
          <Text style={[styles.pillText, !projectId && styles.pillTextActive]}>All Projects</Text>
        </TouchableOpacity>
        {projects.map((p) => {
          const active = projectId === p._id;
          return (
            <TouchableOpacity
              key={p._id}
              style={[styles.pill, active && styles.pillActive]}
              onPress={() => setProjectId(p._id)}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>{p.name}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={{ gap: 8, alignItems: 'center' }}
      >
        {STATUS_FILTERS.map((s) => {
          const active = status === s.value;
          return (
            <TouchableOpacity
              key={s.label}
              style={[styles.pill, active && styles.pillActive]}
              onPress={() => setStatus(s.value)}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>{s.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FlatList
        data={leads}
        keyExtractor={(i) => i._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        ListEmptyComponent={
          <MgrEmptyState title="No leads in queue" subtitle="Try adjusting your project or status filters." />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.82}
            style={styles.card}
            onPress={() => navigation.navigate('LeadDetailVerify', { id: item._id })}
          >
            <View style={styles.rowBetween}>
              <Text style={styles.leadId}>{item.leadId}</Text>
              <MgrStatusBadge status={item.status} />
            </View>
            <Text style={styles.name}>{item.customer?.fullName || 'Customer'}</Text>
            <Text style={styles.meta}>
              {item.projectId?.name || 'Project'} • By {item.userId?.fullName || 'User'}
              {item.teamOwnerId?.fullName ? ` (Team: ${item.teamOwnerId.fullName})` : ''}
            </Text>
            <View style={styles.footerRow}>
              <Text style={styles.reward}>Reward: ₹{item.rewardSnapshot?.amount ?? 0}</Text>
              <ChevronRight size={16} color={MGR_COLORS.accent} />
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: MGR_COLORS.bg, padding: 14 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: MGR_COLORS.surface,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
    borderRadius: MGR_RADIUS.md,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 13, color: MGR_COLORS.textPrimary },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: MGR_COLORS.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  clearText: { fontSize: 11, fontWeight: '700', color: MGR_COLORS.primary },
  filterRow: { maxHeight: 38, marginBottom: 8 },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: MGR_COLORS.surface,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  pillActive: { backgroundColor: MGR_COLORS.accent, borderColor: MGR_COLORS.accent },
  pillText: { fontSize: 12, fontWeight: '600', color: MGR_COLORS.textPrimary },
  pillTextActive: { color: MGR_COLORS.white },
  card: {
    backgroundColor: MGR_COLORS.surface,
    borderRadius: MGR_RADIUS.lg,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  leadId: { fontSize: 12, fontWeight: '800', color: MGR_COLORS.accent },
  name: { fontSize: 15, fontWeight: '800', color: MGR_COLORS.textPrimary, marginTop: 4 },
  meta: { fontSize: 12, color: MGR_COLORS.textSecondary, marginTop: 3 },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: MGR_COLORS.bg,
  },
  reward: { fontSize: 12, fontWeight: '800', color: MGR_COLORS.primary },
});
