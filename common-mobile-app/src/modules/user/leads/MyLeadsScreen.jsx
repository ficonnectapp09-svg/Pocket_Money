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
import { Plus, Search } from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import {
  EarnEmptyState,
  EarnErrorState,
  EarnPrimaryButton,
  EarnSkeletonList,
  EarnStatusBadge,
} from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

const STATUS_FILTERS = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Under Verification', value: 'Under Verification' },
  { label: 'Approved', value: 'Approved' },
  { label: 'Rejected', value: 'Rejected' },
  { label: 'Duplicate', value: 'Duplicate' },
  { label: 'Info Needed', value: 'Additional Information Required' },
];

export default function MyLeadsScreen({ navigation }) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchText, setSearchText] = useState('');

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['common-user-leads'],
    queryFn: userMobileService.getMyLeads,
  });

  const leads = useMemo(() => (Array.isArray(data) ? data : data?.items || []), [data]);

  const counts = useMemo(() => {
    const c = { total: leads.length, pending: 0, approved: 0, rejected: 0 };
    leads.forEach((l) => {
      if (['Pending', 'Submitted', 'Pending Assignment', 'Under Verification', 'Additional Information Required'].includes(l.status)) {
        c.pending += 1;
      } else if (l.status === 'Approved') c.approved += 1;
      else if (['Rejected', 'Duplicate'].includes(l.status)) c.rejected += 1;
    });
    return c;
  }, [leads]);

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      const statusOk =
        statusFilter === 'ALL'
          ? true
          : statusFilter === 'Pending'
          ? ['Pending', 'Submitted', 'Pending Assignment'].includes(l.status)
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
            placeholder="Search referral ID, customer, project..."
            placeholderTextColor={USER_COLORS.textSecondary}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('SubmitLead')}>
          <Plus size={18} color={USER_COLORS.white} />
          <Text style={styles.addBtnText}>Refer</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summaryRow}>
        {[
          { label: 'Total', val: counts.total, color: USER_COLORS.primary },
          { label: 'In Review', val: counts.pending, color: USER_COLORS.warning },
          { label: 'Approved', val: counts.approved, color: USER_COLORS.success },
          { label: 'Closed', val: counts.rejected, color: USER_COLORS.danger },
        ].map((s) => (
          <View key={s.label} style={styles.summaryPill}>
            <Text style={[styles.sumVal, { color: s.color }]}>{s.val}</Text>
            <Text style={styles.sumLbl}>{s.label}</Text>
          </View>
        ))}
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
          const mobile = item.customer?.mobile ? `••••••${String(item.customer.mobile).slice(-4)}` : '—';
          const rewardAmt = item.rewardSnapshot?.amount ?? 0;
          const rewardStatus = item.rewardCredited
            ? 'Credited'
            : ['Rejected', 'Duplicate', 'Cancelled'].includes(item.status)
            ? 'Not Credited'
            : 'Pending';
          return (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.card}
              onPress={() => navigation.navigate('LeadDetail', { leadId: item._id })}
            >
              <View style={styles.cardTop}>
                <Text style={styles.leadId}>{item.leadId}</Text>
                <EarnStatusBadge status={item.status} />
              </View>
              <Text style={styles.customerName}>
                {item.customer?.fullName || 'Customer'} ({mobile})
              </Text>
              <Text style={styles.projectName}>{item.projectId?.name || 'Project'}</Text>
              {item.duplicateReason ? (
                <Text style={styles.dupText} numberOfLines={2}>
                  Duplicate Reason: {item.duplicateReason}
                </Text>
              ) : item.publicRemarks ? (
                <Text style={styles.remarkText} numberOfLines={1}>
                  {item.publicRemarks}
                </Text>
              ) : null}
              <View style={styles.cardFooter}>
                <Text style={styles.dateText}>
                  {new Date(item.createdAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </Text>
                <Text style={styles.rewardText}>
                  ₹{rewardAmt} • {rewardStatus} →
                </Text>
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
  addBtnText: { fontSize: 13, fontWeight: '800', color: USER_COLORS.white },
  summaryRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, marginTop: 10 },
  summaryPill: {
    flex: 1,
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.md,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  sumVal: { fontSize: 16, fontWeight: '800' },
  sumLbl: { fontSize: 10, color: USER_COLORS.textSecondary, fontWeight: '600' },
  filterRow: { maxHeight: 42, marginTop: 10 },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: USER_COLORS.surface,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  pillActive: { backgroundColor: USER_COLORS.accent, borderColor: USER_COLORS.accent },
  pillText: { fontSize: 12, fontWeight: '600', color: USER_COLORS.textPrimary },
  pillTextActive: { color: USER_COLORS.white },
  card: {
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.lg,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  leadId: { fontSize: 11, fontWeight: '800', color: USER_COLORS.accent },
  customerName: { fontSize: 15, fontWeight: '800', color: USER_COLORS.textPrimary, marginTop: 5 },
  projectName: { fontSize: 12, color: USER_COLORS.textSecondary, marginTop: 2 },
  dupText: { fontSize: 12, color: USER_COLORS.danger, marginTop: 6, fontWeight: '600' },
  remarkText: { fontSize: 12, color: USER_COLORS.primary, marginTop: 6, fontStyle: 'italic' },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: USER_COLORS.bg,
  },
  dateText: { fontSize: 11, color: USER_COLORS.textSecondary },
  rewardText: { fontSize: 12, fontWeight: '800', color: USER_COLORS.primary },
});
