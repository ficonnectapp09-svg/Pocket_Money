import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import { ClipboardList, Search } from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { PrimaryButton, StatusBadge } from '../../../components/common/BankingUI';
import { COLORS, RADIUS, SPACING } from '../../../theme/tokens';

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
    const c = {
      total: leads.length,
      pending: 0,
      verifying: 0,
      approved: 0,
      rejected: 0,
      duplicate: 0,
      info: 0,
    };
    leads.forEach((l) => {
      if (['Pending', 'Submitted', 'Pending Assignment'].includes(l.status)) c.pending += 1;
      else if (l.status === 'Under Verification') c.verifying += 1;
      else if (l.status === 'Approved') c.approved += 1;
      else if (l.status === 'Rejected') c.rejected += 1;
      else if (l.status === 'Duplicate') c.duplicate += 1;
      else if (l.status === 'Additional Information Required') c.info += 1;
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

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.navy} />
        <Text style={styles.loadingText}>Loading your leads...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errTitle}>Failed to load leads</Text>
        <Text style={styles.errSub}>
          {error?.response?.data?.message || 'Please check your connection and try again.'}
        </Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} style={{ marginTop: 14, paddingHorizontal: 28 }} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* Overview Bar */}
      <View style={styles.overviewCard}>
        <View style={styles.kpiItem}>
          <Text style={styles.kpiVal}>{counts.total}</Text>
          <Text style={styles.kpiLbl}>Total</Text>
        </View>
        <View style={styles.kpiItem}>
          <Text style={[styles.kpiVal, { color: COLORS.warning }]}>{counts.pending + counts.verifying}</Text>
          <Text style={styles.kpiLbl}>In Queue</Text>
        </View>
        <View style={styles.kpiItem}>
          <Text style={[styles.kpiVal, { color: COLORS.success }]}>{counts.approved}</Text>
          <Text style={styles.kpiLbl}>Approved</Text>
        </View>
        <View style={styles.kpiItem}>
          <Text style={[styles.kpiVal, { color: COLORS.danger }]}>{counts.rejected + counts.duplicate}</Text>
          <Text style={styles.kpiLbl}>Closed</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Search color={COLORS.textSecondary} size={17} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by Lead ID, customer, or project..."
          placeholderTextColor={COLORS.textSecondary}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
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
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <ClipboardList color={COLORS.textSecondary} size={36} />
            <Text style={styles.emptyTitle}>No Leads Found</Text>
            <Text style={styles.emptySub}>
              {leads.length === 0
                ? 'You have not submitted any customer referrals yet.'
                : 'No leads match the selected filter or search.'}
            </Text>
            {leads.length === 0 && (
              <PrimaryButton
                title="Submit Your First Lead"
                onPress={() => navigation.navigate('SubmitLeadPicker')}
                style={{ marginTop: 14 }}
              />
            )}
          </View>
        }
        renderItem={({ item }) => {
          const mobile = item.customer?.mobile ? `••••••${String(item.customer.mobile).slice(-4)}` : '—';
          const rewardAmt = item.rewardSnapshot?.amount ?? 0;
          const rewardStatus = item.rewardCredited
            ? 'Credited'
            : ['Rejected', 'Duplicate', 'Cancelled'].includes(item.status)
            ? 'Not Credited'
            : item.status === 'Approved'
            ? 'Not Eligible'
            : 'Pending';
          return (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.card}
              onPress={() => navigation.navigate('LeadDetail', { leadId: item._id })}
            >
              <View style={styles.cardTop}>
                <Text style={styles.leadId}>{item.leadId}</Text>
                <StatusBadge status={item.status} />
              </View>
              <Text style={styles.customerName}>
                {item.customer?.fullName || 'Customer'} ({mobile})
              </Text>
              <Text style={styles.projectName}>
                {item.projectId?.name || 'Project'}
                {item.categoryId?.name ? ` • ${item.categoryId.name}` : ''}
              </Text>
              {item.publicRemarks ? (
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
                <View style={styles.footerRight}>
                  <Text style={styles.rewardText}>
                    ₹{rewardAmt} • {rewardStatus}
                  </Text>
                  <Text style={styles.viewLink}>Details →</Text>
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
  screen: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg },
  loadingText: { marginTop: 10, color: COLORS.textSecondary, fontSize: 13 },
  errTitle: { fontSize: 16, fontWeight: '800', color: COLORS.danger },
  errSub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  overviewCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.navy,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    borderRadius: RADIUS.lg,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  kpiItem: { flex: 1, alignItems: 'center' },
  kpiVal: { fontSize: 18, fontWeight: '800', color: COLORS.white },
  kpiLbl: { fontSize: 11, color: '#CBD5E1', marginTop: 2, fontWeight: '600' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    marginTop: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 13, color: COLORS.textPrimary },
  filterScroll: { maxHeight: 46, marginTop: 10 },
  filterContent: { paddingHorizontal: SPACING.md, gap: 8, alignItems: 'center' },
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pillActive: { backgroundColor: COLORS.yellow, borderColor: COLORS.navy },
  pillText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  pillTextActive: { color: COLORS.navy, fontWeight: '800' },
  listContent: { padding: SPACING.md, paddingBottom: 28 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  leadId: { fontSize: 12, fontWeight: '800', color: COLORS.blue },
  customerName: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginTop: 6 },
  projectName: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  remarkText: { fontSize: 11, color: COLORS.blue, marginTop: 4 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  dateText: { fontSize: 11, color: COLORS.textSecondary },
  footerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rewardText: { fontSize: 12, fontWeight: '800', color: COLORS.success },
  viewLink: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 28,
    alignItems: 'center',
    marginTop: 16,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy, marginTop: 10 },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
});
