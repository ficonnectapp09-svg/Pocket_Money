import React, { useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, Plus, Search, User } from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import {
  EarnEmptyState,
  EarnErrorState,
  EarnPrimaryButton,
  EarnSkeletonList,
  EarnStatusBadge,
} from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

export default function MyLeadsScreen({ navigation }) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchText, setSearchText] = useState('');

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['common-user-leads'],
    queryFn: userMobileService.getMyLeads,
  });

  const leads = useMemo(() => (Array.isArray(data) ? data : data?.items || []), [data]);

  const counts = useMemo(() => {
    const c = { total: leads.length, pending: 0, approved: 0, rejected: 0, duplicate: 0 };
    leads.forEach((l) => {
      if (['Pending', 'Submitted', 'Pending Assignment', 'Under Verification', 'Additional Information Required'].includes(l.status)) {
        c.pending += 1;
      } else if (l.status === 'Approved') c.approved += 1;
      else if (l.status === 'Rejected') c.rejected += 1;
      else if (l.status === 'Duplicate') c.duplicate += 1;
    });
    return c;
  }, [leads]);

  const STATUS_FILTERS = [
    { label: `All (${counts.total})`, value: 'ALL' },
    { label: `Approved (${counts.approved})`, value: 'Approved' },
    { label: `Pending (${counts.pending})`, value: 'Pending' },
    { label: 'Rejected', value: 'Rejected' },
    { label: 'Duplicate', value: 'Duplicate' },
    { label: 'Info Needed', value: 'Additional Information Required' },
  ];

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      const statusOk =
        statusFilter === 'ALL'
          ? true
          : statusFilter === 'Pending'
          ? ['Pending', 'Submitted', 'Pending Assignment', 'Under Verification'].includes(l.status)
          : l.status === statusFilter;

      const q = searchText.trim().toLowerCase();
      const searchOk =
        !q ||
        l.leadId?.toLowerCase().includes(q) ||
        l.customer?.fullName?.toLowerCase().includes(q) ||
        l.projectId?.name?.toLowerCase().includes(q);
      return statusOk && searchOk;
    });
  }, [leads, statusFilter, searchText]);

  if (isLoading) return <EarnSkeletonList count={5} />;
  if (isError) {
    return (
      <EarnErrorState
        message={error?.response?.data?.message || 'Unable to load your referrals.'}
        onRetry={refetch}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.topActions}>
        <View style={styles.searchWrap}>
          <Search size={16} color={USER_COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by Lead ID or customer..."
            placeholderTextColor={USER_COLORS.textSecondary}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('SubmitLead')}>
          <Plus size={18} color={USER_COLORS.primary} />
          <Text style={styles.addBtnText}>Refer</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={{ gap: 8, paddingHorizontal: 14, alignItems: 'center' }}
      >
        {STATUS_FILTERS.map((f) => {
          const active = statusFilter === f.value;
          return (
            <TouchableOpacity
              key={f.value}
              style={[styles.pill, active && styles.pillActive]}
              onPress={() => setStatusFilter(f.value)}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i._id}
        contentContainerStyle={{ padding: 14, paddingBottom: 28, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={
          <View>
            <EarnEmptyState
              title="No Referrals Found"
              subtitle={
                leads.length === 0
                  ? 'You have not submitted any customer referrals yet.'
                  : 'No referrals match your selected filter.'
              }
            />
            {leads.length === 0 ? (
              <EarnPrimaryButton
                title="Submit Your First Referral"
                onPress={() => navigation.navigate('SubmitLead')}
                style={{ marginHorizontal: 24 }}
              />
            ) : null}
          </View>
        }
        renderItem={({ item }) => {
          const rewardAmt = item.rewardSnapshot?.amount ?? 0;
          return (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.card}
              onPress={() => navigation.navigate('LeadDetail', { leadId: item._id })}
            >
              <View style={styles.cardRow}>
                <View style={styles.avatar}>
                  <User size={18} color={USER_COLORS.blue} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.leadId}>{item.leadId}</Text>
                  <Text style={styles.customerName}>{item.customer?.fullName || 'Customer'}</Text>
                  <Text style={styles.projectName}>{item.projectId?.name || 'Project'}</Text>
                  <Text style={styles.dateText}>
                    {new Date(item.createdAt).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
                <View style={styles.rightCol}>
                  <EarnStatusBadge status={item.status} />
                  <View style={styles.amtRow}>
                    <Text style={styles.rewardText}>₹{rewardAmt}</Text>
                    <ChevronRight size={15} color={USER_COLORS.textSecondary} />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: USER_COLORS.bg },
  topActions: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingTop: 12, alignItems: 'center' },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: USER_COLORS.surface,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    borderRadius: USER_RADIUS.md,
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 13, color: USER_COLORS.textPrimary },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: USER_COLORS.accent,
    borderRadius: USER_RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addBtnText: { fontSize: 13, fontWeight: '800', color: USER_COLORS.primary },
  filterRow: { maxHeight: 44, marginTop: 10 },
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: USER_COLORS.surface,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  pillActive: { backgroundColor: USER_COLORS.primary, borderColor: USER_COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: USER_COLORS.textPrimary },
  pillTextActive: { color: USER_COLORS.white },
  card: {
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.lg,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leadId: { fontSize: 11, fontWeight: '800', color: USER_COLORS.blue },
  customerName: { fontSize: 15, fontWeight: '800', color: USER_COLORS.textPrimary, marginTop: 1 },
  projectName: { fontSize: 12, color: USER_COLORS.textSecondary, marginTop: 1 },
  dateText: { fontSize: 10, color: USER_COLORS.textSecondary, marginTop: 3 },
  rightCol: { alignItems: 'flex-end', gap: 8 },
  amtRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  rewardText: { fontSize: 14, fontWeight: '800', color: USER_COLORS.textPrimary },
});
