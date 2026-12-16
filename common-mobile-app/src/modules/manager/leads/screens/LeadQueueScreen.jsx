import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react-native';
import { managerMobileService } from '../services/mobileApi';
import { PrimaryButton, StatusBadge } from '../../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../../theme/tokens';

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

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.navy} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errTitle}>Failed to load lead queue</Text>
        <Text style={styles.errSub}>
          {error?.response?.data?.message || 'Check your connection and retry.'}
        </Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} style={{ marginTop: 14, paddingHorizontal: 24 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <Search size={17} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search Lead ID, customer, or referrer..."
          placeholderTextColor={COLORS.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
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
        {STATUS_FILTERS.map((f) => {
          const active = status === f.value;
          return (
            <TouchableOpacity
              key={f.label}
              style={[styles.pill, active && styles.pillActive]}
              onPress={() => setStatus(f.value)}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FlatList
        data={leads}
        keyExtractor={(item) => item._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        ListEmptyComponent={<Text style={styles.empty}>No leads in the common queue.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('LeadDetailVerify', { id: item._id })}
          >
            <View style={styles.row}>
              <Text style={styles.id}>{item.leadId}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.name}>{item.customer?.fullName}</Text>
            <Text style={styles.meta}>
              {item.projectId?.name || 'Project'} • Reward: ₹{item.rewardSnapshot?.amount ?? 0}
            </Text>
            <Text style={styles.referrer}>
              Referred By: {item.userId ? `${item.userId.fullName} (${item.userId.mobile})` : 'Legacy / Unattributed'}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, paddingHorizontal: 16, paddingTop: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg },
  errTitle: { fontSize: 16, fontWeight: '800', color: COLORS.danger },
  errSub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, textAlign: 'center' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 13, color: COLORS.textPrimary },
  filterRow: { maxHeight: 40, marginBottom: 10 },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pillActive: { backgroundColor: COLORS.yellow, borderColor: COLORS.navy },
  pillText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  pillTextActive: { color: COLORS.navy, fontWeight: '800' },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { fontSize: 12, color: COLORS.blue, fontWeight: '700' },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginTop: 6 },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  referrer: { fontSize: 12, color: COLORS.navy, fontWeight: '600', marginTop: 6 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
});
