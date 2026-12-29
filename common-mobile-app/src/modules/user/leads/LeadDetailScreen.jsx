import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Clock, IndianRupee, MapPin, Phone, User } from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { PrimaryButton, StatusBadge } from '../../../components/common/BankingUI';
import { SPACING } from '../../../theme/tokens';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';
const COLORS = { ...USER_COLORS, navy: USER_COLORS.primary, blue: USER_COLORS.accent, yellow: USER_COLORS.accent, mint: USER_COLORS.accentSoft };
const RADIUS = USER_RADIUS;

export default function LeadDetailScreen({ route }) {
  const { leadId } = route.params;
  const queryClient = useQueryClient();
  const [infoRemarks, setInfoRemarks] = useState('');

  const { data: lead, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['common-user-lead-detail', leadId],
    queryFn: () => userMobileService.getLeadById(leadId),
    enabled: Boolean(leadId),
  });

  const provideInfoMutation = useMutation({
    mutationFn: (payload) => userMobileService.provideLeadInfo(leadId, payload),
    onSuccess: () => {
      setInfoRemarks('');
      queryClient.invalidateQueries({ queryKey: ['common-user-lead-detail', leadId] });
      queryClient.invalidateQueries({ queryKey: ['common-user-leads'] });
      queryClient.invalidateQueries({ queryKey: ['common-user-dashboard'] });
      Alert.alert('Submitted', 'Additional information sent to the verification team.');
    },
    onError: (err) => {
      Alert.alert('Error', err?.response?.data?.message || 'Unable to submit information');
    },
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.navy} />
      </View>
    );
  }

  if (isError || !lead) {
    return (
      <View style={styles.center}>
        <Text style={styles.errTitle}>Unable to load lead details</Text>
        <Text style={styles.errSub}>
          {error?.response?.data?.message || 'Please try again.'}
        </Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} style={{ marginTop: 14, paddingHorizontal: 24 }} />
      </View>
    );
  }

  const timeline = lead.statusHistory || [];
  const customEntries = Object.entries(lead.customFieldsData || {});

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
    >
      {/* Header Summary */}
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.leadCode}>{lead.leadId}</Text>
            <Text style={styles.projectTitle}>{lead.projectId?.name || 'Project'}</Text>
            <Text style={styles.catSub}>{lead.categoryId?.name || 'Category'}</Text>
          </View>
          <StatusBadge status={lead.status} />
        </View>

        <View style={styles.rewardBox}>
          <IndianRupee color={COLORS.yellow} size={18} />
          <View style={{ flex: 1 }}>
            <Text style={styles.rewardLabel}>
              Reward Snapshot •{' '}
              {lead.rewardCredited
                ? 'Credited to Wallet'
                : ['Rejected', 'Duplicate', 'Cancelled'].includes(lead.status)
                ? 'Not Credited'
                : lead.status === 'Approved'
                ? 'Approved (Not Eligible / Unconfigured)'
                : 'Pending Verification'}
            </Text>
            <Text style={styles.rewardVal}>
              ₹{lead.rewardSnapshot?.amount ?? lead.rewardSnapshot?.rewardValue ?? 0} ({lead.rewardSnapshot?.rewardType || 'FIXED'})
            </Text>
            {lead.rewardCredited && lead.rewardCreditedAt ? (
              <Text style={styles.creditedAtText}>
                Credited on {new Date(lead.rewardCreditedAt).toLocaleString('en-IN')}
              </Text>
            ) : null}
          </View>
        </View>
      </View>

      {/* Duplicate Reason Card */}
      {(lead.status === 'Duplicate' || lead.duplicateReason) && (
        <View style={[styles.actionCard, { borderColor: '#FECACA', backgroundColor: '#FEF2F2' }]}>
          <View style={styles.actionHeader}>
            <AlertCircle color={COLORS.danger} size={20} />
            <Text style={[styles.actionTitle, { color: COLORS.danger }]}>Marked as Duplicate</Text>
          </View>
          <Text style={[styles.actionDesc, { color: COLORS.textPrimary }]}>
            Reason: {lead.duplicateReason || lead.publicRemarks || 'Duplicate lead detected.'}
          </Text>
          {lead.verifiedAt ? (
            <Text style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 4 }}>
              Reviewed on {new Date(lead.verifiedAt).toLocaleString('en-IN')}
            </Text>
          ) : null}
        </View>
      )}

      {/* Additional Info Request Action */}
      {lead.status === 'Additional Information Required' && (
        <View style={styles.actionCard}>
          <View style={styles.actionHeader}>
            <AlertCircle color={COLORS.warning} size={20} />
            <Text style={styles.actionTitle}>Additional Information Requested</Text>
          </View>
          {lead.publicRemarks ? <Text style={styles.actionDesc}>{lead.publicRemarks}</Text> : null}
          <TextInput
            style={styles.textarea}
            placeholder="Provide the requested details (min 3 characters)..."
            placeholderTextColor={COLORS.textSecondary}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            value={infoRemarks}
            onChangeText={setInfoRemarks}
          />
          <PrimaryButton
            title={provideInfoMutation.isPending ? 'Submitting...' : 'Submit Requested Info'}
            disabled={provideInfoMutation.isPending}
            onPress={() => {
              if (infoRemarks.trim().length < 3) {
                Alert.alert('Required', 'Please enter at least 3 characters.');
                return;
              }
              provideInfoMutation.mutate({ remarks: infoRemarks.trim() });
            }}
            style={{ marginTop: 10 }}
          />
        </View>
      )}

      {/* Public Remarks */}
      {lead.publicRemarks ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Manager Remarks</Text>
          <Text style={styles.remarksText}>{lead.publicRemarks}</Text>
        </View>
      ) : null}

      {/* Customer Info */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Customer Information</Text>
        <View style={styles.infoRow}>
          <User color={COLORS.textSecondary} size={16} />
          <Text style={styles.infoText}>{lead.customer?.fullName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Phone color={COLORS.textSecondary} size={16} />
          <Text style={styles.infoText}>{lead.customer?.mobile}</Text>
        </View>
        <View style={styles.infoRow}>
          <MapPin color={COLORS.textSecondary} size={16} />
          <Text style={styles.infoText}>
            {lead.customer?.city}, {lead.customer?.district}, {lead.customer?.state} - {lead.customer?.pincode}
          </Text>
        </View>
        {lead.customer?.description ? (
          <Text style={styles.noteText}>Notes: {lead.customer.description}</Text>
        ) : null}
      </View>

      {/* Custom Fields */}
      {customEntries.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Submitted Project Details</Text>
          {customEntries.map(([key, val]) => (
            <View key={key} style={styles.kvRow}>
              <Text style={styles.kvKey}>{key}</Text>
              <Text style={styles.kvVal}>
                {Array.isArray(val) ? val.join(', ') : typeof val === 'boolean' ? (val ? 'Yes' : 'No') : String(val)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Status Timeline */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Status Timeline</Text>
        {timeline.length === 0 ? (
          <Text style={styles.noteText}>No status events recorded yet.</Text>
        ) : (
          timeline.map((ev, index) => (
            <View key={`${ev.status}-${index}`} style={styles.timelineRow}>
              <View style={styles.timelineDotCol}>
                <View style={styles.dot} />
                {index < timeline.length - 1 && <View style={styles.line} />}
              </View>
              <View style={styles.timelineBody}>
                <View style={styles.timelineTop}>
                  <Text style={styles.timelineStatus}>{ev.status}</Text>
                  <View style={styles.timeRow}>
                    <Clock color={COLORS.textSecondary} size={11} />
                    <Text style={styles.timelineDate}>
                      {new Date(ev.timestamp || ev.changedAt || ev.createdAt || lead.createdAt).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                </View>
                {ev.remarks ? <Text style={styles.timelineRemarks}>{ev.remarks}</Text> : null}
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: SPACING.md, paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg },
  errTitle: { fontSize: 16, fontWeight: '800', color: COLORS.danger },
  errSub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, textAlign: 'center' },
  heroCard: {
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.xl,
    padding: 18,
    marginBottom: 14,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  leadCode: { fontSize: 12, fontWeight: '700', color: COLORS.yellow },
  projectTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white, marginTop: 4 },
  catSub: { fontSize: 12, color: '#CBD5E1', marginTop: 2 },
  rewardBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 14,
  },
  rewardLabel: { fontSize: 11, color: '#CBD5E1' },
  rewardVal: { fontSize: 15, fontWeight: '800', color: COLORS.white },
  creditedAtText: { fontSize: 11, color: COLORS.yellow, marginTop: 2, fontWeight: '600' },
  actionCard: {
    backgroundColor: COLORS.warningBg,
    borderColor: COLORS.warning,
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 14,
  },
  actionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  actionDesc: { fontSize: 13, color: COLORS.textPrimary, marginTop: 6 },
  textarea: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 10,
    marginTop: 10,
    minHeight: 76,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginBottom: 10 },
  remarksText: { fontSize: 13, color: COLORS.textPrimary, lineHeight: 19 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  infoText: { fontSize: 13, color: COLORS.textPrimary, flex: 1 },
  noteText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.bg,
  },
  kvKey: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  kvVal: { fontSize: 13, color: COLORS.textPrimary, fontWeight: '700', maxWidth: '60%', textAlign: 'right' },
  timelineRow: { flexDirection: 'row', gap: 12, minHeight: 46 },
  timelineDotCol: { alignItems: 'center', width: 16 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.navy, marginTop: 4 },
  line: { width: 2, flex: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  timelineBody: { flex: 1, paddingBottom: 12 },
  timelineTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  timelineStatus: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timelineDate: { fontSize: 11, color: COLORS.textSecondary },
  timelineRemarks: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
});
