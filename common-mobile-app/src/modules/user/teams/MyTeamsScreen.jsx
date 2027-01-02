import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Coins,
  MessageCircle,
  Phone,
  Send,
  Share2,
  Users,
  Wallet,
  X,
} from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { EarnErrorState, EarnSkeletonList } from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

export default function MyTeamsScreen() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [distModal, setDistModal] = useState(null);
  const [distAmount, setDistAmount] = useState('');
  const [distNote, setDistNote] = useState('');
  const [expandedMap, setExpandedMap] = useState({});
  const [branchMap, setBranchMap] = useState({});
  const [memberDetail, setMemberDetail] = useState(null);

  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['common-user-my-team', search],
    queryFn: () => userMobileService.getMyTeam({ search }),
  });

  const { data: hierarchy, refetch: refetchHierarchy } = useQuery({
    queryKey: ['common-user-team-hierarchy', search],
    queryFn: () => userMobileService.getTeamHierarchy({ search }),
  });

  const toggleBranch = async (node) => {
    const id = node._id;
    if (expandedMap[id]) {
      setExpandedMap((p) => ({ ...p, [id]: false }));
      return;
    }
    if (!branchMap[id] && (node.directReferralCount || 0) > 0) {
      const kids = await userMobileService.getTeamBranch(id);
      setBranchMap((p) => ({ ...p, [id]: kids }));
    }
    setExpandedMap((p) => ({ ...p, [id]: true }));
  };

  const openMemberDetails = async (memberId) => {
    try {
      const detail = await userMobileService.getTeamMember(memberId);
      setMemberDetail(detail);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Unable to load member details');
    }
  };

  const distributeMutation = useMutation({
    mutationFn: userMobileService.distributeTeamReward,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['common-user-my-team'] });
      qc.invalidateQueries({ queryKey: ['common-user-wallet'] });
      qc.invalidateQueries({ queryKey: ['common-user-dashboard'] });
      setDistModal(null);
      Alert.alert('Success', 'Reward shared with team member!');
    },
    onError: (err) => Alert.alert('Error', err.response?.data?.message || 'Distribution failed'),
  });

  if (isLoading) return <EarnSkeletonList count={5} />;
  if (isError) return <EarnErrorState message="Unable to load My Teams." onRetry={refetch} />;

  const ov = data?.overview || {};
  const members = data?.members || [];
  const earnings = data?.earnings || [];
  const myMembership = data?.myMembership;

  const handleShare = () => {
    Share.share({
      message: `Join my Pocket Money team via Forge India Connect: ${data?.referralLink}`,
    }).catch(() => {});
  };

  const renderHierarchyBranch = (node, depth = 0) => {
    const kids = branchMap[node._id] || [];
    const isExp = Boolean(expandedMap[node._id]);
    const hasKids = (node.directReferralCount || 0) > 0;
    return (
      <View key={node._id} style={{ marginLeft: Math.min(depth, 4) * 14, marginBottom: 6 }}>
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
              {hasKids ? (
                <TouchableOpacity onPress={() => toggleBranch(node)} style={styles.expandBtn}>
                  {isExp ? <ChevronDown size={14} color={USER_COLORS.primary} /> : <ChevronRight size={14} color={USER_COLORS.primary} />}
                </TouchableOpacity>
              ) : null}
              <Text style={styles.name} numberOfLines={1}>{node.fullName}</Text>
            </View>
            <TouchableOpacity onPress={() => openMemberDetails(node._id)}>
              <Text style={styles.code}>View Details →</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.meta}>
            {node.userId} • Level {node.level} • Direct: {node.directReferralCount ?? 0}
          </Text>
        </View>
        {isExp && kids.map((k) => renderHierarchyBranch(k, depth + 1))}
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 112 }}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => {
            refetch();
            refetchHierarchy();
          }}
        />
      }
    >
      {/* My Team Membership (if user joined via referral) */}
      {myMembership && (
        <View style={styles.memberBox}>
          <Text style={styles.badge}>MY TEAM MEMBERSHIP</Text>
          <Text style={styles.memberTitle}>Team Owner: {myMembership.teamOwnerName}</Text>
          <Text style={styles.memberSub}>
            Agreed Share:{' '}
            {myMembership.sharingArrangement?.sharingType === 'FIXED'
              ? `₹${myMembership.sharingArrangement.value} / approved lead`
              : `${myMembership.sharingArrangement?.value ?? 50}% of approved reward`}
          </Text>
          <View style={styles.kpiRow}>
            <View style={styles.miniStat}>
              <Text style={styles.miniLbl}>Earned Share</Text>
              <Text style={styles.miniVal}>₹{myMembership.earnedRewardShare}</Text>
            </View>
            <View style={styles.miniStat}>
              <Text style={styles.miniLbl}>Pending</Text>
              <Text style={[styles.miniVal, { color: '#D97706' }]}>₹{myMembership.pendingRewardShare}</Text>
            </View>
          </View>
        </View>
      )}

      {/* Invite Members Card */}
      <View style={styles.inviteCard}>
        <Text style={styles.inviteTag}>INVITE MEMBERS</Text>
        <Text style={styles.inviteCode}>Code: {data?.referralCode}</Text>
        <Text style={styles.inviteLink} numberOfLines={2}>{data?.referralLink}</Text>
        <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
          <Share2 size={15} color={USER_COLORS.primary} />
          <Text style={styles.shareBtnText}>Share Referral Link</Text>
        </TouchableOpacity>
      </View>

      {/* Overview KPIs */}
      <View style={styles.kpiGrid}>
        {[
          { label: 'Direct Members', value: `${ov.activeDirectMembers ?? ov.activeMembers ?? 0} / ${ov.directMembers ?? ov.totalMembers ?? 0}`, icon: Users },
          { label: 'Indirect Network', value: ov.indirectMembers ?? 0, icon: Users },
          { label: 'Total Network', value: ov.totalNetworkMembers ?? ov.totalMembers ?? 0, icon: Users },
          { label: 'Pending Share', value: `₹${Number(ov.pendingRewardDistribution ?? 0).toLocaleString('en-IN')}`, icon: Wallet },
        ].map(({ label, value, icon: Icon }) => (
          <View key={label} style={styles.kpiCard}>
            <Icon size={18} color={USER_COLORS.primaryDark} />
            <Text style={styles.kpiLbl}>{label}</Text>
            <Text style={styles.kpiVal}>{value}</Text>
          </View>
        ))}
      </View>

      {/* Search Members */}
      <TextInput
        style={styles.searchInput}
        placeholder="Search team members..."
        placeholderTextColor={USER_COLORS.textSecondary}
        value={search}
        onChangeText={setSearch}
      />

      {/* Team Network Hierarchy */}
      <Text style={styles.secTitle}>
        Team Network Hierarchy ({hierarchy?.root?.totalNetworkCount ?? 0})
      </Text>
      {!(hierarchy?.level1 || []).length ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No referral hierarchy yet. Share your link to invite members.</Text>
        </View>
      ) : (
        (hierarchy?.level1 || []).map((n) => renderHierarchyBranch(n, 0))
      )}

      {/* Direct Members List */}
      <Text style={[styles.secTitle, { marginTop: 10 }]}>Direct Members ({members.length})</Text>
      {!members.length ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No team members yet. Share your link to build your team.</Text>
        </View>
      ) : (
        members.map((m) => (
          <View key={m._id} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.name}>{m.fullName}</Text>
              <Text style={styles.code}>{m.userId}</Text>
            </View>
            <Text style={styles.meta}>
              Leads: {m.totalLeads} ({m.approvedLeads} Approved) • Payable: ₹{m.outstandingRewards}
            </Text>
          </View>
        ))
      )}

      {/* Team Earnings & Share Reward */}
      <Text style={[styles.secTitle, { marginTop: 14 }]}>Team Earnings ({earnings.length})</Text>
      {earnings.map((e) => {
        const remaining = Math.max(0, e.memberShareAmount - e.distributedAmount);
        return (
          <View key={e._id} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.name}>{e.leadCode} • {e.memberId?.fullName}</Text>
              <Text style={styles.code}>₹{e.totalReward}</Text>
            </View>
            <Text style={styles.meta}>
              Agreed Share: ₹{e.memberShareAmount} • Remaining: ₹{remaining}
            </Text>
            {remaining > 0 ? (
              <TouchableOpacity
                style={styles.distBtn}
                onPress={() => {
                  setDistModal(e);
                  setDistAmount(String(remaining));
                  setDistNote('');
                }}
              >
                <Send size={13} color={USER_COLORS.primary} />
                <Text style={styles.distBtnText}>Share Reward</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.doneText}>Distributed</Text>
            )}
          </View>
        );
      })}

      {/* Member Details Modal */}
      <Modal visible={Boolean(memberDetail)} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.name}>{memberDetail?.member?.fullName}</Text>
              <TouchableOpacity onPress={() => setMemberDetail(null)}>
                <X size={20} color={USER_COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.meta}>
              {memberDetail?.member?.userId} • Level {memberDetail?.member?.relativeLevel ?? 1} •{' '}
              {memberDetail?.member?.status}
            </Text>
            <Text style={styles.meta}>
              Referrer: {memberDetail?.member?.directReferrerName || '—'} • Downstream:{' '}
              {memberDetail?.member?.downstreamNetworkCount ?? 0}
            </Text>
            <Text style={styles.meta}>
              Leads: {memberDetail?.leadStats?.total ?? 0} (Approved: {memberDetail?.leadStats?.approved ?? 0}, Pending:{' '}
              {memberDetail?.leadStats?.pending ?? 0}, Rejected: {memberDetail?.leadStats?.rejected ?? 0})
            </Text>
            {memberDetail?.member?.isDirectMember && memberDetail?.member?.mobile ? (
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                <TouchableOpacity
                  style={styles.distBtn}
                  onPress={() => Linking.openURL(`tel:${memberDetail.member.mobile}`).catch(() => {})}
                >
                  <Phone size={13} color={USER_COLORS.primary} />
                  <Text style={styles.distBtnText}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.distBtn, { backgroundColor: '#166534' }]}
                  onPress={() =>
                    Linking.openURL(`https://wa.me/91${memberDetail.member.mobile}`).catch(() => {})
                  }
                >
                  <MessageCircle size={13} color="#FFFFFF" />
                  <Text style={[styles.distBtnText, { color: '#FFFFFF' }]}>WhatsApp</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>

      {/* Distribution Modal */}
      <Modal visible={Boolean(distModal)} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.name}>Share Reward</Text>
              <TouchableOpacity onPress={() => setDistModal(null)}>
                <X size={20} color={USER_COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.meta}>
              Member: {distModal?.memberId?.fullName} • Available Balance: ₹{ov.availableBalance ?? 0}
            </Text>
            <TextInput
              style={styles.modalInput}
              keyboardType="numeric"
              value={distAmount}
              onChangeText={setDistAmount}
              placeholder="Amount (₹)"
            />
            <TextInput
              style={styles.modalInput}
              value={distNote}
              onChangeText={setDistNote}
              placeholder="Optional note"
            />
            <TouchableOpacity
              style={styles.shareBtn}
              disabled={distributeMutation.isPending}
              onPress={() =>
                distributeMutation.mutate({
                  teamEarningId: distModal._id,
                  amount: Number(distAmount),
                  idempotencyKey: `mob_dist_${distModal._id}_${Date.now()}`,
                  note: distNote,
                })
              }
            >
              <Text style={styles.shareBtnText}>
                {distributeMutation.isPending ? 'Processing...' : 'Confirm & Share'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: USER_COLORS.bg, padding: 14 },
  memberBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: USER_RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    marginBottom: 12,
  },
  badge: { fontSize: 10, fontWeight: '800', color: USER_COLORS.primaryDark },
  memberTitle: { fontSize: 15, fontWeight: '800', color: USER_COLORS.textPrimary, marginTop: 4 },
  memberSub: { fontSize: 12, color: USER_COLORS.textSecondary, marginTop: 2 },
  kpiRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  miniStat: { flex: 1, backgroundColor: USER_COLORS.bg, borderRadius: 10, padding: 10 },
  miniLbl: { fontSize: 10.5, color: USER_COLORS.textSecondary },
  miniVal: { fontSize: 15, fontWeight: '800', color: USER_COLORS.primary, marginTop: 2 },
  inviteCard: {
    backgroundColor: USER_COLORS.primary,
    borderRadius: USER_RADIUS.lg,
    padding: 16,
    marginBottom: 14,
  },
  inviteTag: { fontSize: 10, fontWeight: '800', color: USER_COLORS.accent, letterSpacing: 1 },
  inviteCode: { fontSize: 17, fontWeight: '800', color: '#FFFFFF', marginTop: 4 },
  inviteLink: { fontSize: 11, color: '#CBD5E1', marginTop: 4 },
  shareBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: USER_COLORS.accent,
    borderRadius: 999,
    paddingVertical: 10,
  },
  shareBtnText: { fontSize: 12.5, fontWeight: '800', color: USER_COLORS.primary },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  kpiCard: {
    width: '48.4%',
    backgroundColor: '#FFFFFF',
    borderRadius: USER_RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  kpiLbl: { fontSize: 11, color: USER_COLORS.textSecondary, marginTop: 5 },
  kpiVal: { fontSize: 15, fontWeight: '800', color: USER_COLORS.textPrimary, marginTop: 2 },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontSize: 13,
    marginBottom: 12,
    color: USER_COLORS.textPrimary,
  },
  secTitle: { fontSize: 14, fontWeight: '800', color: USER_COLORS.textPrimary, marginBottom: 8 },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: USER_RADIUS.md, padding: 16, alignItems: 'center' },
  emptyText: { fontSize: 12, color: USER_COLORS.textSecondary, textAlign: 'center' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: USER_RADIUS.md,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 13.5, fontWeight: '800', color: USER_COLORS.textPrimary },
  code: { fontSize: 11, fontWeight: '700', color: USER_COLORS.primaryDark },
  meta: { fontSize: 11.5, color: USER_COLORS.textSecondary, marginTop: 4 },
  distBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: USER_COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  distBtnText: { fontSize: 11, fontWeight: '800', color: USER_COLORS.primary },
  doneText: { marginTop: 6, fontSize: 11, fontWeight: '700', color: '#047857' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: USER_RADIUS.lg, padding: 16, gap: 10 },
  modalInput: {
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: USER_COLORS.textPrimary,
  },
  expandBtn: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: USER_COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
